import { useState, useEffect } from 'react';
import axios from 'axios';
import { FaCheck, FaTimes, FaCalendarAlt } from 'react-icons/fa';

const LeaveApproval = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLeaves = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/leaves/pending');
      setLeaves(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLeaves(); }, []);

  const handleAction = async (id, status) => {
    try {
      await axios.patch(`http://localhost:5000/api/leaves/${id}/status`, { status });
      // Remove from list locally
      setLeaves(leaves.filter(l => l._id !== id));
    } catch (error) {
      alert("Action failed");
    }
  };

  if (loading) return <div className="p-4 text-gray-500">Loading pending requests...</div>;

  return (
  <div className="rounded-lg border border-slate-200 bg-white shadow">
    <h2 className="border-b border-slate-200 px-5 py-4 text-sm font-semibold">{leaves.length} pending requests</h2>
    {leaves.length === 0 && <p className="py-16 text-center text-slate-500">You're all caught up. New requests will appear here.</p>}
    <div className="divide-y divide-slate-100">
      {leaves.map(leave => (
        <div key={leave._id} className="flex flex-wrap items-center gap-4 px-5 py-4">
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-slate-900">{leave.studentId?.name} <span className="font-normal text-slate-500">Room {leave.studentId?.room || 'N/A'}</span></p>
            <p className="mt-1 text-xs text-slate-500">{new Date(leave.startDate).toLocaleDateString()} to {new Date(leave.endDate).toLocaleDateString()}</p>
            <p className="mt-2 text-slate-700">{leave.reason}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => handleAction(leave._id, 'rejected')} className="rounded-md border border-rose-300 px-3 py-2 font-medium text-rose-700 hover:bg-rose-50">Reject</button>
            <button onClick={() => handleAction(leave._id, 'approved')} className="rounded-md bg-blue-600 px-3 py-2 font-medium text-white hover:bg-blue-700">Approve</button>
          </div>
        </div>
      ))}
    </div>
  </div>
);
};

export default LeaveApproval;