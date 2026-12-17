import { useState, useEffect } from 'react';
import axios from 'axios';
import { FaCommentDots, FaStar } from 'react-icons/fa';

const FeedbackList = ({ limit = 0, title = "Recent Student Feedback" }) => {
  const [feedbacks, setFeedbacks] = useState([]);

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        const { data } = await axios.get('http://localhost:5000/api/feedback');
        setFeedbacks(data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchFeedback();
  }, []);

  // Filter if limit is set
  const displayFeedbacks = limit > 0 ? feedbacks.slice(0, limit) : feedbacks;

  return (
  <div className="rounded-lg border border-slate-200 bg-white shadow">
    <h3 className="border-b border-slate-200 px-5 py-4 text-sm font-semibold">{title}</h3>
    <div className="divide-y divide-slate-100">
      {displayFeedbacks.length === 0 && <p className="p-5 text-slate-500">No feedback yet.</p>}
      {displayFeedbacks.map((fb) => (
        <div key={fb._id} className="px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize">{fb.category}</span>
            <span className="flex text-amber-400">
              {[...Array(5)].map((_, i) => <FaStar key={i} size={12} className={i < fb.rating ? '' : 'text-slate-200'} />)}
            </span>
            <span className="ml-auto text-xs text-slate-400">{new Date(fb.createdAt).toLocaleDateString()}</span>
          </div>
          <p className="mt-2">{fb.comment}</p>
          <p className="mt-1 text-xs text-slate-500">{fb.userId?.name || 'Anonymous'}</p>
        </div>
      ))}
    </div>
  </div>
);
};

export default FeedbackList;