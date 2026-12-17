export default function IssueDetails({ issue }) {
  return (
    <div className="mt-3 space-y-2 text-xs text-slate-500">
      <p className="capitalize">Priority: {issue.priority}{issue.assignee && ` · Assigned to ${issue.assignee}`}</p>
      {issue.photo && <img src={issue.photo} alt="Complaint" className="max-h-48 rounded-md border border-slate-200" />}
      <ul className="border-l-2 border-slate-200 pl-3">
        {issue.history?.map(h => <li key={h._id} className="py-0.5">{h.text}, {new Date(h.at).toLocaleString()}</li>)}
      </ul>
    </div>
  );
}