import { useState, useEffect } from 'react';
import axios from 'axios';
import { FaBullhorn, FaExclamationCircle } from 'react-icons/fa';

const StudentNoticeBoard = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        const { data } = await axios.get('http://localhost:5000/api/notices');
        setNotices(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchNotices();
  }, []);

  return (
  <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white shadow">
    {loading && <p className="p-5 text-slate-500">Loading announcements...</p>}
    {!loading && notices.length === 0 && <p className="py-16 text-center text-slate-500">No active notices.</p>}
    {notices.map(notice => (
      <article key={notice._id} className="px-5 py-4">
        <div className="flex items-center gap-3">
          <h3 className="flex-1 font-semibold">{notice.title}</h3>
          {notice.priority !== 'normal' && <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${notice.priority === 'emergency' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'}`}>{notice.priority}</span>}
          <span className="text-xs text-slate-400">{new Date(notice.createdAt).toLocaleDateString()}</span>
        </div>
        <p className="mt-2 whitespace-pre-wrap text-slate-600">{notice.content}</p>
      </article>
    ))}
  </div>
);
};

export default StudentNoticeBoard;