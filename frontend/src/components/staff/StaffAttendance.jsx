import { useState } from 'react';
import axios from 'axios';
import { FaClock, FaMapMarkerAlt } from 'react-icons/fa';

const StaffAttendance = () => {
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [msg, setMsg] = useState('');

  const handleClockIn = () => {
    setStatus('loading');
    if (!navigator.geolocation) {
      setMsg('Geolocation not supported');
      setStatus('error');
      return;
    }

    navigator.geolocation.getCurrentPosition(async (position) => {
      try {
        const { latitude, longitude } = position.coords;
        await axios.post('http://localhost:5000/api/attendance', {
          lat: latitude,
          lng: longitude
        });
        setMsg('✅ Clocked In Successfully!');
        setStatus('success');
      } catch (error) {
        setMsg('Clock In Failed: ' + (error.response?.data?.message || error.message));
        setStatus('error');
      }
    });
  };

  return (
  <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow">
    <div>
      <h2 className="text-sm font-semibold">Staff attendance</h2>
      <p className="mt-1 text-slate-500">Mark your presence for today.</p>
      {msg && <p className={`mt-2 ${status === 'success' ? 'text-emerald-700' : 'text-rose-700'}`}>{msg}</p>}
    </div>
    <button onClick={handleClockIn} disabled={status === 'loading' || status === 'success'} className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700">
      {status === 'loading' ? 'Locating...' : status === 'success' ? 'Present' : 'Clock in'}
    </button>
  </div>
);
};

export default StaffAttendance;