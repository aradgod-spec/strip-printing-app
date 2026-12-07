import React, { useEffect, useMemo, useState } from 'react';

const machines = ['آلة كومباكتا 1', 'آلة كومباكتا 2', 'آلة الروتمان'];
const shifts = ['الصباح', 'المساء', 'الليل'];
const roles = ['مشغل آلة أول', 'مشغل آلة', 'مساعد فني', 'عامل ستيكر', 'المسؤول', 'عامل يومي'];
const STORAGE_KEY = 'strip-printing-shift-schedules-v2';
const ADMIN_PIN = '1234';

function loadStoredSchedules() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return {
      draft: stored.draft && typeof stored.draft === 'object' ? stored.draft : {},
      published: stored.published && typeof stored.published === 'object' ? stored.published : {},
    };
  } catch {
    return { draft: {}, published: {} };
  }
}

function scheduleKey(machineIndex, shiftIndex) {
  return `m${machineIndex}_s${shiftIndex}`;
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
  const [schedules, setSchedules] = useState(loadStoredSchedules);

  const key = scheduleKey(machineIndex, shiftIndex);
  const draftEmployees = schedules.draft[key] || [];
  const publishedEmployees = schedules.published[key] || [];
  const shownEmployees = mode === 'admin' ? draftEmployees : publishedEmployees;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(schedules));
    } catch {
      // Keep editing available for this visit if browser storage is disabled.
    }
  }, [schedules]);

  const employeesByRole = useMemo(
    () => roles.map((item) => ({
      role: item,
      employees: shownEmployees.filter((employee) => employee.role === item),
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
    setMode('admin');
  }

  function addEmployee(event) {
    event.preventDefault();
    const employeeName = name.trim();
    if (!employeeName || !adminUnlocked) return;

    setSchedules((current) => ({
      ...current,
      draft: {
        ...current.draft,
        [key]: [
          ...(current.draft[key] || []),
          { id: `${Date.now()}-${Math.random()}`, name: employeeName, computer: computer.trim(), role },
        ],
      },
    }));
    setName('');
    setComputer('');
  }

  function removeEmployee(id) {
    if (!adminUnlocked) return;
    setSchedules((current) => ({
      ...current,
      draft: {
        ...current.draft,
        [key]: (current.draft[key] || []).filter((employee) => employee.id !== id),
      },
    }));
  }

  function publishSchedule() {
    if (!adminUnlocked) return;
    setSchedules((current) => ({
      ...current,
      published: {
        ...current.published,
        [key]: [...(current.draft[key] || [])],
      },
    }));
    window.alert(`تم نشر جدول ${shifts[shiftIndex]} — ${machines[machineIndex]} في الصفحة الرئيسية.`);
  }

  function switchToHome() {
    setMode('home');
    setAdminUnlocked(false);
    setPinError('');
  }

  return (
    <main className="min-h-screen bg-blue-600 p-4 text-white sm:p-6" dir="rtl">
      <section className="mx-auto max-w-4xl rounded-xl bg-blue-700 p-4 shadow-xl sm:p-6">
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
            <button type="button" onClick={() => setMode('login')} className="rounded-lg bg-blue-900 px-4 py-2 font-bold hover:bg-blue-950">
              دخول المسؤول
            </button>
          )}
        </header>

        {mode === 'login' && (
          <form onSubmit={unlockAdmin} className="mb-6 rounded-lg bg-white p-4 text-gray-900">
            <label htmlFor="admin-pin" className="mb-2 block font-bold">الرقم السري للمسؤول</label>
            <div className="flex flex-wrap gap-2">
              <input id="admin-pin" type="password" inputMode="numeric" value={pin} onChange={(event) => setPin(event.target.value)} className="min-w-0 flex-1 rounded border p-3" autoComplete="current-password" />
              <button type="submit" className="rounded-lg bg-green-700 px-5 py-3 font-bold text-white hover:bg-green-800">دخول</button>
            </div>
            {pinError && <p role="alert" className="mt-2 text-red-700">{pinError}</p>}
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
            <button key={shift} type="button" aria-pressed={shiftIndex === index} onClick={() => setShiftIndex(index)} className={`rounded-lg border-2 px-4 py-2 font-bold ${shiftIndex === index ? 'border-white bg-white text-blue-800' : 'border-blue-300 bg-blue-800 text-white hover:bg-blue-900'}`}>
              {shift}
            </button>
          ))}
        </div>

        <h2 className="mb-4 rounded-lg bg-blue-800 p-3 text-lg font-bold">
          {machines[machineIndex]} — وردية {shifts[shiftIndex]}
          {mode !== 'admin' && <span className="mr-2 text-sm font-normal text-blue-100">(عرض فقط)</span>}
        </h2>

        {mode === 'admin' && adminUnlocked && (
          <>
            <form onSubmit={addEmployee} className="mb-5 grid gap-3 rounded-lg bg-white p-4 text-gray-900 sm:grid-cols-2">
              <label className="grid gap-1 font-semibold">
                اسم الموظف
                <input value={name} onChange={(event) => setName(event.target.value)} required className="rounded border p-2" placeholder="اكتب الاسم" />
              </label>
              <label className="grid gap-1 font-semibold">
                رقم الكمبيوتر
                <input value={computer} onChange={(event) => setComputer(event.target.value)} className="rounded border p-2" placeholder="اختياري" />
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
                      {mode === 'admin' && adminUnlocked && (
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
