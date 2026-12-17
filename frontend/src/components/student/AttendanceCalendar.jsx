import { useEffect, useState } from 'react';
import axios from 'axios';

export default function AttendanceCalendar() {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [days, setDays] = useState({});
  useEffect(() => {
    if (month) axios.get(`http://localhost:5000/api/attendance/history?month=${month}`).then(r => setDays(r.data)).catch(console.error);
  }, [month]);
  const [y, m] = month.split('-').map(Number);
  const total = new Date(y, m, 0).getDate() || 0;
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }).slice(0, 7);
  const dates = Array.from({ length: total }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`);
  const counted = dates.filter(d => d <= today && days[d] !== 'leave');
  const pct = counted.length ? Math.round(counted.filter(d => days[d] === 'present').length / counted.length * 100) : 0;
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold">Attendance: {pct}%</h2>
        <input type="month" value={month} onChange={e => setMonth(e.target.value)} />
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {dates.map(d => (
          <span key={d} title={days[d]} className={`rounded py-2 ${days[d] === 'present' ? 'bg-emerald-100 text-emerald-800' : days[d] === 'leave' ? 'bg-amber-100 text-amber-800' : 'bg-slate-50 text-slate-500'}`}>{Number(d.slice(8))}</span>
        ))}
      </div>
      <p className="mt-3 text-xs text-slate-500">Green is present, amber is on leave.</p>
    </div>
  );
}