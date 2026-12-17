import { useState, useEffect } from 'react';
import axios from 'axios';
import { FaBullhorn, FaTrash, FaExclamationCircle } from 'react-icons/fa';

const NoticeBoard = () => {
  const [notices, setNotices] = useState([]);
  const [newNotice, setNewNotice] = useState({ title: '', content: '', priority: 'normal' });

  const fetchNotices = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/notices');
      setNotices(data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => { fetchNotices(); }, []);

  const handlePost = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/notices', newNotice);
      alert("Notice Posted!");
      setNewNotice({ title: '', content: '', priority: 'normal' });
      fetchNotices();
    } catch (error) {
      alert("Failed to post notice");
    }
  };

  const handleDelete = async (id) => {
    if(confirm("Delete this notice?")) {
        try {
            await axios.delete(`http://localhost:5000/api/notices/${id}`);
            fetchNotices();
        } catch(e) { alert("Failed to delete"); }
    }
  };

  return (
  <div className="rounded-lg border border-slate-200 bg-white shadow">
    <h2 className="border-b border-slate-200 px-5 py-4 text-sm font-semibold">Notice board</h2>
    <form onSubmit={handlePost} className="space-y-3 border-b border-slate-200 p-5">
      <input required placeholder="Notice title" className="w-full" value={newNotice.title}
        onChange={e => setNewNotice({ ...newNotice, title: e.target.value })} />
      <textarea required placeholder="Details" className="h-24 w-full" value={newNotice.content}
        onChange={e => setNewNotice({ ...newNotice, content: e.target.value })} />
      <div className="flex items-center justify-between gap-3">
        <select value={newNotice.priority} onChange={e => setNewNotice({ ...newNotice, priority: e.target.value })}>
          <option value="normal">Normal priority</option>
          <option value="high">High priority</option>
          <option value="emergency">Emergency</option>
        </select>
        <button type="submit" className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700">Post notice</button>
      </div>
    </form>
    <div className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
      {notices.length === 0 && <p className="p-5 text-slate-500">No active notices.</p>}
      {notices.map(notice => (
        <div key={notice._id} className="px-5 py-4">
          <div className="flex items-center gap-2">
            <h3 className="flex-1 font-semibold">{notice.title}</h3>
            {notice.priority !== 'normal' && (
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${notice.priority === 'emergency' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'}`}>{notice.priority}</span>
            )}
            <button onClick={() => handleDelete(notice._id)} aria-label="Delete notice" className="p-1 text-slate-400 hover:text-rose-600"><FaTrash size={12} /></button>
          </div>
          <p className="mt-1 text-slate-600">{notice.content}</p>
          <p className="mt-2 text-xs text-slate-400">{new Date(notice.createdAt).toLocaleString()}</p>
        </div>
      ))}
    </div>
  </div>
);
};

export default NoticeBoard;