import { useEffect, useState } from 'react';
import axios from 'axios';

const api = 'http://localhost:5000/api/rooms';

export default function RoomRequest() {
  const [rooms, setRooms] = useState([]);
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState({ toRoom: '', reason: '' });

  const load = () => Promise.all([axios.get(api), axios.get(`${api}/requests`)])
    .then(([r, q]) => { setRooms(r.data); setRequests(q.data); }).catch(console.error);
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    try { await axios.post(`${api}/requests`, form); setForm({ toRoom: '', reason: '' }); load(); }
    catch (error) { alert(error.response?.data?.message || 'Request failed'); }
  };

  return (
    <div className="mb-6 rounded-lg border border-slate-200 bg-white p-5 shadow">
      <h2 className="mb-3 text-sm font-semibold">Request a room change</h2>
      <form onSubmit={submit} className="flex flex-wrap gap-2">
        <select required value={form.toRoom} onChange={e => setForm({ ...form, toRoom: e.target.value })}>
          <option value="">Choose room</option>
          {rooms.filter(r => r.count < r.capacity).map(r => <option key={r._id} value={r.number}>{r.number} ({r.capacity - r.count} free)</option>)}
        </select>
        <input required className="min-w-0 flex-1" placeholder="Reason" value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} />
        <button className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white">Send</button>
      </form>
      {requests[0] && <p className="mt-3 text-slate-500">Latest: Room {requests[0].toRoom}, {requests[0].status}</p>}
    </div>
  );
}