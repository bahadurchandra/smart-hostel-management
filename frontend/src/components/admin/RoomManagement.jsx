import { useEffect, useState } from 'react';
import axios from 'axios';

const api = 'http://localhost:5000/api';
const box = 'rounded-lg border border-slate-200 bg-white p-5 shadow';
const btn = 'rounded-md bg-blue-600 px-4 py-2 font-medium text-white';

export default function RoomManagement() {
  const [rooms, setRooms] = useState([]);
  const [requests, setRequests] = useState([]);
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({ number: '', capacity: 2 });
  const [pick, setPick] = useState({ studentId: '', number: '' });

  const load = async () => {
    const [r, q, u] = await Promise.all([axios.get(`${api}/rooms`), axios.get(`${api}/rooms/requests`), axios.get(`${api}/users`)]);
    setRooms(r.data); setRequests(q.data); setStudents(u.data.filter(s => s.role === 'student' && s.approved));
  };
  useEffect(() => { load().catch(console.error); }, []);

  const run = async (call) => {
    try { await call(); await load(); }
    catch (error) { alert(error.response?.data?.message || 'Something went wrong'); }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-2">
        <form className={`${box} flex flex-wrap gap-2`} onSubmit={e => { e.preventDefault(); run(() => axios.post(`${api}/rooms`, form)); }}>
          <input required placeholder="Room number" value={form.number} onChange={e => setForm({ ...form, number: e.target.value })} />
          <input required type="number" min="1" className="w-20" value={form.capacity} onChange={e => setForm({ ...form, capacity: e.target.value })} />
          <button className={btn}>Add room</button>
        </form>
        <form className={`${box} flex flex-wrap gap-2`} onSubmit={e => { e.preventDefault(); run(() => axios.put(`${api}/rooms/assign`, pick)); }}>
          <select required value={pick.studentId} onChange={e => setPick({ ...pick, studentId: e.target.value })}>
            <option value="">Student</option>
            {students.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
          <select required value={pick.number} onChange={e => setPick({ ...pick, number: e.target.value })}>
            <option value="">Room</option>
            {rooms.map(r => <option key={r._id} value={r.number} disabled={r.count >= r.capacity}>{r.number}</option>)}
          </select>
          <button className={btn}>Assign</button>
        </form>
      </div>

      {requests.length > 0 && (
        <div className={box}>
          <h2 className="mb-2 text-sm font-semibold">Change requests</h2>
          {requests.map(q => (
            <div key={q._id} className="flex flex-wrap items-center gap-3 border-t border-slate-100 py-3">
              <p className="flex-1">{q.studentId?.name}: {q.studentId?.room || 'none'} to {q.toRoom}. <span className="text-slate-500">{q.reason}</span></p>
              <button className={btn} onClick={() => run(() => axios.patch(`${api}/rooms/requests/${q._id}`, { status: 'approved' }))}>Approve</button>
              <button className="text-rose-700" onClick={() => run(() => axios.patch(`${api}/rooms/requests/${q._id}`, { status: 'rejected' }))}>Reject</button>
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {rooms.map(r => (
          <div key={r._id} className={box}>
            <div className="flex justify-between font-semibold">
              <span>Room {r.number}</span>
              <span className={r.count >= r.capacity ? 'text-rose-600' : 'text-emerald-600'}>{r.count}/{r.capacity}</span>
            </div>
            {r.occupants?.map(s => <p key={s._id} className="mt-1 text-slate-500">{s.name}</p>)}
          </div>
        ))}
      </div>
    </div>
  );
}