import React, { useEffect, useMemo, useState } from 'react';

const machines = ['آلة كومباكتا 1', 'آلة كومباكتا 2', 'آلة الروتمان'];
const shifts = ['الصباح', 'المساء', 'الليل'];
const roles = ['مشغل آلة أول', 'مشغل آلة', 'مساعد فني', 'عامل ستيكر', 'المسؤول', 'عامل يومي'];
const STORAGE_KEY = 'strip-printing-schedules';

function readSchedules() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

export default function App() {
  const [machineIndex, setMachineIndex] = useState(0);
  const [shiftIndex, setShiftIndex] = useState(0);
  const [schedules, setSchedules] = useState(readSchedules);
  const [name, setName] = useState('');
  const [computer, setComputer] = useState('');
  const [role, setRole] = useState(roles[0]);

  const scheduleKey = `${machineIndex}-${shiftIndex}`;
  const currentSchedule = schedules[scheduleKey] || [];
  const shiftTitle = useMemo(() => shifts[shiftIndex], [shiftIndex]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(schedules));
    } catch {
      // Keep the schedule usable for this session if browser storage is unavailable.
    }
  }, [schedules]);

  function addEmployee(event) {
    event.preventDefault();
    const employeeName = name.trim();
    if (!employeeName) return;

    setSchedules((previous) => ({
      ...previous,
      [scheduleKey]: [
        ...(previous[scheduleKey] || []),
        { id: `${Date.now()}-${Math.random()}`, name: employeeName, computer: computer.trim(), role },
      ],
    }));
    setName('');
    setComputer('');
  }

  function removeEmployee(id) {
    setSchedules((previous) => ({
      ...previous,
      [scheduleKey]: (previous[scheduleKey] || []).filter((employee) => employee.id !== id),
    }));
  }

  return (
    <main className="min-h-screen bg-blue-600 p-4 text-white sm:p-6" dir="rtl">
      <section className="mx-auto max-w-4xl rounded-xl bg-blue-700 p-4 shadow-xl sm:p-6">
        <h1 className="mb-2 text-2xl font-bold">تطبيق الطباعة - لوحة المسؤول</h1>
        <p className="mb-6 text-blue-100">إدارة جداول الورديات حسب الآلة والوردية.</p>

        <div className="mb-5">
          <label htmlFor="machine-select" className="mb-2 block font-bold">اختر الآلة</label>
          <select
            id="machine-select"
            value={machineIndex}
            onChange={(event) => setMachineIndex(Number(event.target.value))}
            className="w-full rounded-lg border border-blue-200 bg-white p-3 text-gray-900"
          >
            {machines.map((machine, index) => <option key={machine} value={index}>{machine}</option>)}
          </select>
        </div>

        <fieldset className="mb-6">
          <legend className="mb-2 font-bold">اختر الوردية</legend>
          <div className="grid grid-cols-3 gap-2" role="group" aria-label="الورديات">
            {shifts.map((shift, index) => (
              <button
                key={shift}
                type="button"
                aria-pressed={shiftIndex === index}
                onClick={() => setShiftIndex(index)}
                className={`rounded-lg border-2 px-3 py-3 font-bold transition ${
                  shiftIndex === index
                    ? 'border-white bg-white text-blue-800'
                    : 'border-blue-300 bg-blue-800 text-white hover:bg-blue-900'
                }`}
              >
                {shift}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="mb-4 rounded-lg bg-blue-800 p-3 font-bold">
          {machines[machineIndex]} — وردية {shiftTitle}
        </div>

        <form onSubmit={addEmployee} className="mb-6 grid gap-3 rounded-lg bg-white p-4 text-gray-900 sm:grid-cols-2">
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
            إضافة إلى وردية {shiftTitle}
          </button>
        </form>

        <h2 className="mb-3 text-xl font-bold">الموظفون في هذه الوردية ({currentSchedule.length})</h2>
        {currentSchedule.length === 0 ? (
          <p className="rounded-lg bg-blue-800 p-4 text-blue-100">لا يوجد موظفون مضافون إلى هذه الوردية بعد.</p>
        ) : (
          <ul className="space-y-2">
            {currentSchedule.map((employee) => (
              <li key={employee.id} className="flex items-center justify-between gap-3 rounded-lg bg-white p-3 text-gray-900">
                <span>
                  <strong>{employee.name}</strong>
                  <span className="block text-sm text-gray-600">{employee.role}{employee.computer ? ` — الكمبيوتر ${employee.computer}` : ''}</span>
                </span>
                <button type="button" onClick={() => removeEmployee(employee.id)} className="shrink-0 rounded bg-red-600 px-3 py-2 font-bold text-white hover:bg-red-700" aria-label={`حذف ${employee.name}`}>
                  حذف
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
