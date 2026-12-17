import { useState, useEffect } from 'react';
import axios from 'axios';
import { FaCalendarPlus, FaSuitcase } from 'react-icons/fa';

const LeaveRequest = () => {
  const [leaves, setLeaves] = useState([]);
  const [formData, setFormData] = useState({ startDate: '', endDate: '', reason: '' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  const fetchLeaves = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/leaves/my');
      setLeaves(data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => { fetchLeaves(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      await axios.post('http://localhost:5000/api/leaves', formData);
      setMsg({ type: 'success', text: 'Leave Request Submitted!' });
      setFormData({ startDate: '', endDate: '', reason: '' });
      fetchLeaves();
    } catch (error) {
      setMsg({ type: 'error', text: 'Failed to submit request' });
    } finally {
      setLoading(false);
    }
  };

  return (
  <div className="grid items-start gap-6 lg:grid-cols-2">
    <div className="rounded-lg border border-slate-200 bg-white shadow">
      <h2 className="border-b border-slate-200 px-5 py-4 text-sm font-semibold">Apply for leave</h2>
      <form onSubmit={handleSubmit} className="space-y-4 p-5">
        {msg && <p className={`rounded-md px-3 py-2 ${msg.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>{msg.text}</p>}
        <div className="grid grid-cols-2 gap-4">
          {[['startDate', 'From'], ['endDate', 'To']].map(([key, label]) => (
            <label key={key} className="text-xs text-slate-500">{label}
              <input type="date" required className="mt-1 w-full" value={formData[key]} onChange={e => setFormData({ ...formData, [key]: e.target.value })} />
            </label>
          ))}
        </div>
        <textarea required placeholder="Reason for leave" className="h-24 w-full" value={formData.reason} onChange={e => setFormData({ ...formData, reason: e.target.value })} />
        <button disabled={loading} className="w-full rounded-md bg-blue-600 py-2 font-medium text-white hover:bg-blue-700">{loading ? 'Submitting...' : 'Submit request'}</button>
      </form>
    </div>
    <div className="rounded-lg border border-slate-200 bg-white shadow">
      <h2 className="border-b border-slate-200 px-5 py-4 text-sm font-semibold">History</h2>
      <div className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
        {leaves.length === 0 && <p className="p-5 text-slate-500">No leave requests yet.</p>}
        {leaves.map(leave => (
          <div key={leave._id} className="flex items-start justify-between gap-3 px-5 py-4">
            <div>
              <p className="font-medium text-slate-900">{new Date(leave.startDate).toLocaleDateString()} to {new Date(leave.endDate).toLocaleDateString()}</p>
              <p className="mt-1 text-slate-500">{leave.reason}</p>
            </div>
            <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${leave.status === 'approved' ? 'bg-emerald-50 text-emerald-700' : leave.status === 'rejected' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'}`}>{leave.status}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
);
};

export default LeaveRequest;