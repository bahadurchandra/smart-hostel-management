import { useState } from 'react';
import axios from 'axios';

export default function PayModal({ bill, onClose, onPaid }) {
  const [method, setMethod] = useState('UPI');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const pay = async () => {
    setBusy(true);
    setError('');
    await new Promise(done => setTimeout(done, 1500)); // fake processing time
    try {
      await axios.post(`http://localhost:5000/api/bills/${bill._id}/pay`, { method });
      onPaid();
    } catch (e) {
      setError(e.response?.data?.message || 'Payment failed');
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl">
        <p className="mb-3 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800">Demo payment. No real money is charged.</p>
        <p className="text-slate-500">Mess bill for {bill.month}</p>
        <p className="mb-4 text-2xl font-semibold">₹{bill.total}</p>
        {['UPI', 'Card', 'Net banking'].map(m => (
          <label key={m} className="mb-2 flex items-center gap-3 rounded-md border border-slate-200 px-3 py-2">
            <input type="radio" checked={method === m} onChange={() => setMethod(m)} /> {m}
          </label>
        ))}
        {error && <p className="text-rose-700">{error}</p>}
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={onClose} disabled={busy} className="rounded-md border border-slate-300 px-4 py-2">Cancel</button>
          <button onClick={pay} disabled={busy} className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white">{busy ? 'Processing...' : 'Pay now'}</button>
        </div>
      </div>
    </div>
  );
}