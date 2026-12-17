import { useState, useEffect } from 'react';
import axios from 'axios';
import { FaFilter, FaStar, FaUserTag } from 'react-icons/fa';

const FeedbackAnalysis = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [filterRoom, setFilterRoom] = useState('');
  const [filterCategory, setFilterCategory] = useState('');

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        const { data } = await axios.get('http://localhost:5000/api/feedback');
        setFeedbacks(data);
        setFiltered(data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchFeedback();
  }, []);

  // Filter Logic
  useEffect(() => {
    let result = feedbacks;
    if (filterCategory) {
        result = result.filter(f => f.category === filterCategory);
    }
    if (filterRoom) {
        // Assuming user object has room populated. Backend getAllFeedback needs to populate 'userId' with 'room'
        // We need to update backend controller to ensure room is sent.
        // For now, let's assume it is or check safely.
        result = result.filter(f => f.userId?.room?.toLowerCase().includes(filterRoom.toLowerCase()));
    }
    setFiltered(result);
  }, [filterRoom, filterCategory, feedbacks]);

  return (
  <div className="rounded-lg border border-slate-200 bg-white shadow">
    <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
      <h2 className="text-sm font-semibold">Student feedback</h2>
      <span className="text-slate-500">{filtered.length} reports</span>
    </div>
    <div className="flex gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3">
      <input placeholder="Filter by room" className="min-w-0 flex-1" value={filterRoom} onChange={e => setFilterRoom(e.target.value)} />
      <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
        <option value="">All categories</option>
        <option value="food">Food</option>
        <option value="hygiene">Hygiene</option>
        <option value="facility">Facility</option>
      </select>
    </div>
    <div className="max-h-[520px] divide-y divide-slate-100 overflow-y-auto">
      {filtered.map(fb => (
        <div key={fb._id} className="px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize">{fb.category}</span>
            <span className="flex text-xs text-amber-400">
              {[...Array(5)].map((_, i) => <FaStar key={i} className={i < fb.rating ? '' : 'text-slate-200'} />)}
            </span>
            <span className="ml-auto text-xs text-slate-400">{new Date(fb.createdAt).toLocaleDateString()}</span>
          </div>
          <p className="mt-2 text-slate-800">{fb.comment}</p>
          <p className="mt-1 text-xs text-slate-500">{fb.userId?.name || 'Anonymous'}{fb.userId?.room && `, Room ${fb.userId.room}`}</p>
        </div>
      ))}
    </div>
  </div>
);
};

export default FeedbackAnalysis;