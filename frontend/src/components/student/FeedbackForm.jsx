import { useState } from 'react';
import axios from 'axios';
import { FaStar, FaPaperPlane, FaCommentDots } from 'react-icons/fa';

const FeedbackForm = () => {
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState('food');
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/feedback', {
        category, rating, comment
      });
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setComment('');
        setRating(5);
      }, 3000);
    } catch (error) {
      alert("Error submitting feedback");
    }
  };

  return (
  <div className="rounded-lg border border-slate-200 bg-white shadow">
    <h2 className="border-b border-slate-200 px-5 py-4 text-sm font-semibold">Send feedback</h2>
    {submitted ? <p className="p-5 text-emerald-700">Thank you. Your feedback has been sent.</p> : (
      <form onSubmit={handleSubmit} className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="food">Food quality</option>
            <option value="hygiene">Hygiene and cleanliness</option>
            <option value="staff">Staff behavior</option>
            <option value="facility">Facilities (Wi-Fi, water)</option>
            <option value="other">Other</option>
          </select>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button key={star} type="button" onClick={() => setRating(star)} aria-label={`${star} stars`}
                className={`text-xl ${star <= rating ? 'text-amber-400' : 'text-slate-200'}`}><FaStar /></button>
            ))}
          </div>
        </div>
        <textarea required placeholder="Tell us what you think" className="h-24 w-full" value={comment} onChange={(e) => setComment(e.target.value)} />
        <button type="submit" className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700">Send feedback</button>
      </form>
    )}
  </div>
);
}
export default FeedbackForm;