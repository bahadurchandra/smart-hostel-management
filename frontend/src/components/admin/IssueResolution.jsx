import { useState, useEffect } from 'react';
import axios from 'axios';
import IssueDetails from '../common/IssueDetails';

const statusStyles = {
  open: 'bg-amber-50 text-amber-700',
  in_progress: 'bg-blue-50 text-blue-700',
  resolved: 'bg-emerald-50 text-emerald-700',
  dismissed: 'bg-slate-100 text-slate-600',
};

const getIssues = (room) => axios.get(
  room
    ? `http://localhost:5000/api/issues?room=${encodeURIComponent(room)}`
    : 'http://localhost:5000/api/issues'
);

const IssueResolution = () => {
  const [issues, setIssues] = useState([]);
  const [filterRoom, setFilterRoom] = useState('');
  const [response, setResponse] = useState('');
  const [selectedIssue, setSelectedIssue] = useState(null);

  const fetchIssues = async () => {
    try {
      const res = await getIssues(filterRoom);
      setIssues(res.data);
    } catch (error) { console.error(error); }
  };

  useEffect(() => {
    let active = true;
    getIssues(filterRoom)
      .then(({ data }) => { if (active) setIssues(data); })
      .catch(error => console.error(error));
    return () => { active = false; };
  }, [filterRoom]);

  const handleResolve = async (isWarning) => {
    if(!selectedIssue || !response) return alert("Write a response first");
    
    try {
      await axios.patch(`http://localhost:5000/api/issues/${selectedIssue}`, {
        status: isWarning ? 'open' : 'resolved', // Warnings might keep ticket open or resolve it.
        adminResponse: response,
        isWarning
      });
      alert(isWarning ? "Warning Sent!" : "Issue Resolved!");
      setResponse('');
      setSelectedIssue(null);
      fetchIssues();
    } catch { alert("Action failed"); }
  };

  const update = async (id, changes) => {
  try {
    await axios.patch(`http://localhost:5000/api/issues/${id}`, changes);
    fetchIssues();
  } catch { alert('Update failed'); }
};

  return (
  <div className="rounded-lg border border-slate-200 bg-white shadow">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
      <h2 className="text-sm font-semibold">{issues.filter(i => i.status === 'open' || i.status === 'in_progress').length} open of {issues.length} issues</h2>
      <input placeholder="Filter by room" className="w-44" value={filterRoom} onChange={e => setFilterRoom(e.target.value)} />
    </div>
    <div className="divide-y divide-slate-100">
      {issues.map(issue => (
        <div key={issue._id} className="px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-900">Room {issue.room}</span>
            <span className="text-slate-500">{issue.studentId?.name}</span>
            <span className="ml-auto text-xs capitalize text-slate-500">{issue.category}</span>
            <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusStyles[issue.status] || 'bg-slate-100 text-slate-600'}`}>
              {issue.status.replace('_', ' ')}
            </span>
          </div>
          <p className="mt-2 text-slate-700">{issue.description}</p>
          <IssueDetails issue={issue} />
          <div className="mt-3 flex flex-wrap gap-2">
  <select value={issue.status} onChange={e => update(issue._id, { status: e.target.value })}>
    <option value="open">Open</option>
    <option value="in_progress">In progress</option>
    <option value="resolved">Resolved</option>
    <option value="dismissed">Dismissed</option>
  </select>
  <select value={issue.priority} onChange={e => update(issue._id, { priority: e.target.value })}>
    <option value="low">Low</option>
    <option value="medium">Medium</option>
    <option value="high">High</option>
  </select>
  <input placeholder="Assign to (press Tab)" defaultValue={issue.assignee} onBlur={e => update(issue._id, { assignee: e.target.value })} />
</div>
          {issue.adminResponse ? (
            <p className={`mt-3 rounded-md px-3 py-2 ${issue.isWarning ? 'bg-rose-50 text-rose-800' : 'bg-slate-50 text-slate-600'}`}>
              <strong>{issue.isWarning ? 'Warning: ' : 'Admin: '}</strong>{issue.adminResponse}
            </p>
          ) : selectedIssue === issue._id ? (
            <div className="mt-3 space-y-2">
              <textarea className="w-full" placeholder="Write a response or warning" value={response} onChange={e => setResponse(e.target.value)} />
              <div className="flex gap-2">
                <button onClick={() => handleResolve(false)} className="rounded-md bg-blue-600 px-3 py-1.5 font-medium text-white">Resolve</button>
                <button onClick={() => handleResolve(true)} className="rounded-md border border-rose-300 px-3 py-1.5 font-medium text-rose-700">Send warning</button>
                <button onClick={() => setSelectedIssue(null)} className="px-3 text-slate-500">Cancel</button>
              </div>
            </div>
          ) : (
            <button onClick={() => setSelectedIssue(issue._id)} className="mt-3 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-50">Reply</button>
          )}
        </div>
      ))}
    </div>
  </div>
);
};

export default IssueResolution;