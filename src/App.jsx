import React, { useEffect, useMemo, useState } from 'react';

const machines = ['آلة كومباكتا 1', 'آلة كومباكتا 2', 'آلة الروتمان'];
const shifts = ['الصباح', 'المساء', 'الليل'];
const roles = ['مشغل آلة أول', 'مشغل آلة', 'مساعد فني', 'عامل ستيكر', 'المسؤول', 'عامل يومي'];
const productionRows = [
  ['start', 'بداية التشغيل', 'Start Shift'],
  ['finish', 'نهاية التشغيل', 'Finish Shift'],
  ['plate-change', 'تغيير بليت', 'Plate Change'],
  ['qc-wait', 'انتظار مراقبة', 'Wait Q.C'],
  ['retouch', 'عمل رتوش', 'Retouch'],
  ['plate-wait', 'انتظار بليت', 'Plate Wait'],
  ['blanket-change', 'تغيير بالانشية', 'Blanket Change'],
  ['mechanical-stop', 'عطل ميكانيكي', 'Mech. Stop'],
  ['electrical-stop', 'عطل كهربائي', 'Elec. Stop'],
  ['paper-break', 'انقطاع ورقي', 'Paper Break'],
  ['print', 'طباعة', 'Print'],
  ['press-adjust', 'تضبيط آلة', 'Press Adjust'],
];
const STORAGE_KEY = 'strip-printing-shift-schedules-v2';
const PRODUCTION_STORAGE_KEY = 'strip-printing-production-tables-v1';
const ADMIN_PIN = '1234';
const DEFAULT_HOURS = 8;
const QUARTERS_PER_HOUR = 4;

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Keep the app usable for this visit when storage is unavailable or full.
  }
}

function loadStoredSchedules() {
  try {
    const stored = JSON.parse(readStorage(STORAGE_KEY) || '{}');
    const published = isRecord(stored?.published) ? stored.published : {};
    const reports = Array.isArray(stored?.reports)
      ? stored.reports.filter((report) => isRecord(report) && Array.isArray(report.employees))
      : Object.entries(published)
        .filter(([schedule, employees]) => /^m\d+_s\d+$/.test(schedule) && Array.isArray(employees))
        .map(([schedule, employees]) => {
          const [, machine, shift] = schedule.match(/^m(\d+)_s(\d+)$/);
          return {
            id: `legacy-${schedule}`,
            machineIndex: Number(machine),
            shiftIndex: Number(shift),
            employees,
            sentAt: null,
          };
        });
    return {
      draft: isRecord(stored?.draft) ? stored.draft : {},
      published,
      reports,
    };
  } catch {
    return { draft: {}, published: {}, reports: [] };
  }
}

function loadProductionTables() {
  try {
    const stored = JSON.parse(readStorage(PRODUCTION_STORAGE_KEY) || '{}');
    return isRecord(stored) ? stored : {};
  } catch {
    return {};
  }
}

function scheduleKey(machineIndex, shiftIndex) {
  return `m${machineIndex}_s${shiftIndex}`;
}

function createId() {
  if (typeof globalThis.crypto?.randomUUID === 'function') return globalThis.crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function normalizeHours(value) {
  const hours = Number(value);
  return Number.isFinite(hours) ? Math.max(DEFAULT_HOURS, Math.floor(hours)) : DEFAULT_HOURS;
}

export default function App() {
  const [mode, setMode] = useState('home');
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [machineIndex, setMachineIndex] = useState(0);
  const [shiftIndex, setShiftIndex] = useState(0);
  const [role, setRole] = useState(roles[0]);
  const [name, setName] = useState('');
  const [computer, setComputer] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [schedules, setSchedules] = useState(loadStoredSchedules);
  const [productionTables, setProductionTables] = useState(loadProductionTables);

  const key = scheduleKey(machineIndex, shiftIndex);
  const draftEmployees = Array.isArray(schedules.draft[key]) ? schedules.draft[key] : [];
  const publishedEmployees = Array.isArray(schedules.published[key]) ? schedules.published[key] : [];
  const shownEmployees = mode === 'admin' ? draftEmployees : publishedEmployees;
  const canEdit = mode === 'admin' && adminUnlocked;
  const storedProductionTable = productionTables[key];
  const productionTable = isRecord(storedProductionTable)
    ? storedProductionTable
    : { hours: DEFAULT_HOURS, markedCells: {} };
  const productionHours = normalizeHours(productionTable.hours);
  const markedCells = isRecord(productionTable.markedCells) ? productionTable.markedCells : {};

  useEffect(() => {
    writeStorage(STORAGE_KEY, schedules);
  }, [schedules]);

  useEffect(() => {
    writeStorage(PRODUCTION_STORAGE_KEY, productionTables);
  }, [productionTables]);

  const employeesByRole = useMemo(
    () => roles.map((item) => ({
      role: item,
      employees: shownEmployees.filter((employee) => employee && employee.role === item),
    })),
    [shownEmployees],
  );

  function unlockAdmin(event) {
    event.preventDefault();
    if (pin !== ADMIN_PIN) {
      setPinError('الرقم السري غير صحيح.');
      return;
    }
    setAdminUnlocked(true);
    setPin('');
    setPinError('');
    setStatusMessage('تم تسجيل الدخول بوضع المسؤول.');
    setMode('admin');
  }

  function addEmployee(event) {
    event.preventDefault();
    const employeeName = name.trim();
    if (!employeeName || !canEdit) return;

    setSchedules((current) => ({
      ...current,
      draft: {
        ...current.draft,
        [key]: [
          ...(Array.isArray(current.draft[key]) ? current.draft[key] : []),
          { id: createId(), name: employeeName, computer: computer.trim(), role },
        ],
      },
    }));
    setName('');
    setComputer('');
    setStatusMessage(`تمت إضافة ${employeeName} إلى مسودة الوردية.`);
  }

  function removeEmployee(id) {
    if (!canEdit) return;
    setSchedules((current) => ({
      ...current,
      draft: {
        ...current.draft,
        [key]: (Array.isArray(current.draft[key]) ? current.draft[key] : []).filter((employee) => employee.id !== id),
      },
    }));
    setStatusMessage('تم حذف الموظف من المسودة.');
  }

  function publishSchedule() {
    if (!canEdit) return;
    setSchedules((current) => {
      const employees = [...(Array.isArray(current.draft[key]) ? current.draft[key] : [])];
      const report = {
        id: createId(),
        machineIndex,
        shiftIndex,
        employees,
        sentAt: new Date().toISOString(),
      };
      return {
        ...current,
        published: { ...current.published, [key]: employees },
        reports: [report, ...(Array.isArray(current.reports) ? current.reports : [])],
      };
    });
    setStatusMessage(`تم نشر جدول ${shifts[shiftIndex]} — ${machines[machineIndex]} في الصفحة الرئيسية.`);
  }

  function updateProductionTable(updater) {
    if (!canEdit) return;
    setProductionTables((current) => {
      const existingValue = current[key];
      const existing = isRecord(existingValue)
        ? existingValue
        : { hours: DEFAULT_HOURS, markedCells: {} };
      return { ...current, [key]: updater(existing) };
    });
  }

  function toggleProductionCell(rowId, quarterIndex) {
    if (!canEdit) return;
    updateProductionTable((current) => {
      const currentCells = isRecord(current.markedCells) ? current.markedCells : {};
      const rowCells = isRecord(currentCells[rowId]) ? currentCells[rowId] : {};
      const nextRowCells = { ...rowCells };
      if (nextRowCells[quarterIndex]) delete nextRowCells[quarterIndex];
      else nextRowCells[quarterIndex] = true;
      return {
        ...current,
        hours: normalizeHours(current.hours),
        markedCells: { ...currentCells, [rowId]: nextRowCells },
      };
    });
  }

  function addProductionHour() {
    if (!canEdit) return;
    updateProductionTable((current) => ({
      ...current,
      hours: normalizeHours(current.hours) + 1,
      markedCells: isRecord(current.markedCells) ? current.markedCells : {},
    }));
    setStatusMessage('تمت إضافة ساعة إلى جدول الإنتاج.');
  }

  function switchToHome() {
    setMode('home');
    setAdminUnlocked(false);
    setPin('');
    setPinError('');
    setStatusMessage('');
  }

  return (
    <main className="min-h-screen bg-blue-600 p-4 text-white sm:p-6" dir="rtl">
      <section className="mx-auto max-w-6xl rounded-xl bg-blue-700 p-4 shadow-xl sm:p-6">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">تطبيق الطباعة</h1>
            <p className="mt-1 text-blue-100">{mode === 'admin' ? 'إدارة وإرسال جداول الورديات' : 'جداول الورديات المنشورة'}</p>
          </div>
          {mode === 'admin' ? (
            <button type="button" onClick={switchToHome} className="rounded-lg bg-blue-900 px-4 py-2 font-bold hover:bg-blue-950">
              الصفحة الرئيسية
            </button>
          ) : (
            <button type="button" onClick={() => { setPinError(''); setStatusMessage(''); setMode('login'); }} className="rounded-lg bg-blue-900 px-4 py-2 font-bold hover:bg-blue-950">
              دخول المسؤول
            </button>
          )}
        </header>

        {statusMessage && <p role="status" aria-live="polite" className="mb-4 rounded-lg bg-blue-950 p-3 text-white">{statusMessage}</p>}

        {mode === 'login' && (
          <form onSubmit={unlockAdmin} className="mb-6 rounded-lg bg-white p-4 text-gray-900">
            <label htmlFor="admin-pin" className="mb-2 block font-bold">الرقم السري للمسؤول</label>
            <div className="flex flex-wrap gap-2">
              <input id="admin-pin" type="password" inputMode="numeric" value={pin} onChange={(event) => setPin(event.target.value)} className="min-w-0 flex-1 rounded border p-3" autoComplete="current-password" aria-invalid={Boolean(pinError)} aria-describedby={pinError ? 'admin-pin-error' : undefined} />
              <button type="submit" className="rounded-lg bg-green-700 px-5 py-3 font-bold text-white hover:bg-green-800">دخول</button>
            </div>
            {pinError && <p id="admin-pin-error" role="alert" className="mt-2 text-red-700">{pinError}</p>}
          </form>
        )}

        <div className="mb-5 grid gap-3 sm:grid-cols-2">
          <label className="grid gap-2 font-bold">
            الآلة
            <select value={machineIndex} onChange={(event) => setMachineIndex(Number(event.target.value))} className="rounded-lg border border-blue-200 bg-white p-3 text-gray-900">
              {machines.map((machine, index) => <option key={machine} value={index}>{machine}</option>)}
            </select>
          </label>
          <label className="grid gap-2 font-bold">
            الوردية
            <select value={shiftIndex} onChange={(event) => setShiftIndex(Number(event.target.value))} className="rounded-lg border border-blue-200 bg-white p-3 text-gray-900">
              {shifts.map((shift, index) => <option key={shift} value={index}>{shift}</option>)}
            </select>
          </label>
        </div>

        <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="اختيار الوردية">
          {shifts.map((shift, index) => (
            <button key={shift} type="button" aria-pressed={shiftIndex === index} onClick={() => setShiftIndex(index)} className={`rounded-lg border-2 px-4 py-2 font-bold ${shiftIndex === index ? 'border-white bg-blue-900' : 'border-blue-300 bg-blue-700 hover:bg-blue-800'}`}>
              {shift}
            </button>
          ))}
        </div>

        <h2 className="mb-4 rounded-lg bg-blue-900 p-3 text-lg font-bold">
          {machines[machineIndex]} — وردية {shifts[shiftIndex]}
          {mode !== 'admin' && <span className="mr-2 text-sm font-normal text-blue-100">(عرض فقط)</span>}
        </h2>

        {mode === 'admin' && (
          <section className="mb-6 space-y-3" aria-labelledby="sent-reports-title">
            <h2 id="sent-reports-title" className="rounded-lg bg-blue-900 p-3 text-lg font-bold">
              سجل التقارير المرسلة
            </h2>
            {schedules.reports.length === 0 ? (
              <p className="rounded-lg bg-white p-4 text-gray-700">لا توجد تقارير مرسلة سابقاً.</p>
            ) : (
              schedules.reports.map((report) => {
                const sentAt = report.sentAt && Number.isFinite(Date.parse(report.sentAt))
                  ? new Date(report.sentAt).toLocaleString('ar-SA')
                  : 'تقرير سابق';
                return (
                  <article key={report.id} className="rounded-lg bg-white p-4 text-gray-900">
                    <h3 className="font-bold">
                      {machines[report.machineIndex] || machines[0]} — وردية {shifts[report.shiftIndex] || shifts[0]}
                    </h3>
                    <p className="mb-2 text-sm text-gray-600">{sentAt}</p>
                    {report.employees.length === 0 ? (
                      <p className="text-gray-600">لا يوجد موظفون مسجلون في هذا التقرير.</p>
                    ) : (
                      <ul className="space-y-1">
                        {report.employees.map((employee) => (
                          <li key={employee.id}>
                            <strong>{employee.name}</strong>
                            {employee.role && <span> — {employee.role}</span>}
                            {employee.computer && <span className="text-gray-600"> — رقم الكمبيوتر: {employee.computer}</span>}
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                );
              })
            )}
          </section>
        )}

        <section className="mb-7 rounded-lg border-2 border-blue-950 bg-blue-600 p-3 sm:p-4" aria-labelledby="production-schedule-title">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 id="production-schedule-title" className="rounded-lg bg-blue-950 px-4 py-3 text-lg font-bold text-white sm:text-xl">
              جدول دائرة الإنتاج — {productionHours} ساعات
            </h2>
            <button type="button" onClick={addProductionHour} disabled={!canEdit} title={!canEdit ? 'سجّل دخول المسؤول لتعديل الجدول' : undefined} className="rounded-lg bg-sky-300 px-4 py-3 font-bold text-blue-950 hover:bg-sky-200 disabled:cursor-not-allowed disabled:opacity-60">
              + إضافة ساعة
            </button>
          </div>
          <p class="mb-3 text-sm text-blue-50">اضغط على أي خانة ربع ساعة لتلوينها بالأحمر، واضغط مرة أخرى لإلغاء التحديد. التغييرات محفوظة على هذا الجهاز.</p>
          {!canEdit && <p className="mb-3 text-sm text-blue-100">جدول الإنتاج للعرض فقط. سجّل دخول المسؤول لتعديله.</p>}
          <div className="overflow-x-auto rounded-lg border-2 border-blue-950">
            <table className="min-w-max border-collapse text-center text-sm" dir="ltr">
              <thead>
                <tr>
                  <th rowSpan={2} className="sticky left-0 z-10 min-w-48 border-2 border-blue-950 bg-blue-950 p-3 text-right font-bold text-white" dir="rtl">البيان / الوقت</th>
                  {Array.from({ length: productionHours }, (_, hourIndex) => (
                    <th key={`hour-${hourIndex}`} colSpan={QUARTERS_PER_HOUR} className="border-2 border-blue-950 bg-blue-950 px-2 py-3 font-bold text-white">{hourIndex + 1}</th>
                  ))}
                </tr>
                <tr>
                  {Array.from({ length: productionHours * QUARTERS_PER_HOUR }, (_, quarterIndex) => (
                    <th key={`quarter-${quarterIndex}`} className="border border-blue-950 bg-blue-900 px-2 py-2 text-xs font-semibold text-white">
                      {String(Math.floor(quarterIndex / QUARTERS_PER_HOUR)).padStart(2, '0')}:{String((quarterIndex % QUARTERS_PER_HOUR) * 15).padStart(2, '0')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {productionRows.map(([rowId, arabicLabel, englishLabel]) => (
                  <tr key={rowId}>
                    <th scope="row" className="sticky left-0 z-10 min-w-48 border-2 border-blue-950 bg-blue-800 p-3 text-right font-bold text-white" dir="rtl">
                      <span className="block">{arabicLabel}</span>
                      <span className="mt-1 block text-xs font-semibold text-blue-100">{englishLabel}</span>
                    </th>
                    {Array.from({ length: productionHours * QUARTERS_PER_HOUR }, (_, quarterIndex) => {
                      const isMarked = Boolean(markedCells[rowId]?.[quarterIndex]);
                      const timeLabel = `${String(Math.floor(quarterIndex / QUARTERS_PER_HOUR)).padStart(2, '0')}:${String((quarterIndex % QUARTERS_PER_HOUR) * 15).padStart(2, '0')}`;
                      return (
                        <td key={`${rowId}-${quarterIndex}`} className="border border-blue-200 bg-sky-300 p-0">
                          <button
                            type="button"
                            disabled={!canEdit}
                            onClick={() => toggleProductionCell(rowId, quarterIndex)}
                            aria-label={`${arabicLabel}، ${timeLabel}${isMarked ? '، محدد' : ''}`}
                            aria-pressed={isMarked}
                            className={`h-12 min-w-9 w-full transition-colors focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-950 disabled:cursor-default ${isMarked ? 'bg-red-600 hover:bg-red-700' : 'bg-sky-300 hover:bg-sky-400'}`}
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {canEdit && (
          <>
            <form onSubmit={addEmployee} className="mb-5 grid gap-3 rounded-lg bg-white p-4 text-gray-900 sm:grid-cols-2">
              <label className="grid gap-1 font-semibold">
                اسم الموظف
                <input value={name} onChange={(event) => setName(event.target.value)} required maxLength={120} className="rounded border p-2" placeholder="اكتب الاسم" />
              </label>
              <label className="grid gap-1 font-semibold">
                رقم الكمبيوتر
                <input value={computer} onChange={(event) => setComputer(event.target.value)} maxLength={60} className="rounded border p-2" placeholder="اختياري" />
              </label>
              <label className="grid gap-1 font-semibold sm:col-span-2">
                المسمى الوظيفي
                <select value={role} onChange={(event) => setRole(event.target.value)} className="rounded border p-2">
                  {roles.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
              <button type="submit" className="rounded-lg bg-green-700 p-3 font-bold text-white hover:bg-green-800 sm:col-span-2">
                إضافة إلى وردية {shifts[shiftIndex]}
              </button>
            </form>
            <button type="button" onClick={publishSchedule} className="mb-6 w-full rounded-lg bg-amber-500 p-3 font-bold text-gray-950 hover:bg-amber-400">
              اعتماد وإرسال هذا الجدول إلى الصفحة الرئيسية
            </button>
          </>
        )}

        <div className="space-y-4">
          {employeesByRole.map(({ role: itemRole, employees }) => (
            <section key={itemRole} className="rounded-lg bg-white p-4 text-gray-900">
              <h3 className="mb-2 font-bold">{itemRole}</h3>
              {employees.length === 0 ? (
                <p className="text-gray-600">لا يوجد موظفون مسجلون في هذه الوردية.</p>
              ) : (
                <ul className="space-y-2">
                  {employees.map((employee) => (
                    <li key={employee.id} className="flex items-center justify-between gap-3 rounded border p-3">
                      <span>
                        <strong>{employee.name}</strong>
                        {employee.computer && <span className="block text-sm text-gray-600">رقم الكمبيوتر: {employee.computer}</span>}
                      </span>
                      {canEdit && (
                        <button type="button" onClick={() => removeEmployee(employee.id)} className="shrink-0 rounded bg-red-600 px-3 py-2 font-bold text-white hover:bg-red-700" aria-label={`حذف ${employee.name}`}>
                          حذف
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </section>
    </main>
  );
}
