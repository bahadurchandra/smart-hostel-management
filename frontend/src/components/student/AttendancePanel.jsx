import { useState } from 'react';
import axios from 'axios';

const AttendancePanel = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleMarkAttendance = () => {
    setLoading(true);
    setMessage('');
    setError('');

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          
          await axios.post('http://localhost:5000/api/attendance', {
            lat: latitude,
            lng: longitude
          });

          setMessage('✅ Attendance Marked Successfully!');
        } catch (err) {
          setError(err.response?.data?.message || 'Failed to mark attendance');
        } finally {
          setLoading(false);
        }
      },
      (geoError) => {
        setError('Location permission denied. Please enable GPS.');
        setLoading(false);
      }
    );
  };

  return (
  <div className="rounded-lg border border-slate-200 bg-white p-5 shadow">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 className="text-sm font-semibold">Today's attendance</h2>
        <p className="mt-1 text-slate-500">You must be within 100m of the hostel.</p>
      </div>
      <button onClick={handleMarkAttendance} disabled={loading} className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700">
        {loading ? 'Locating...' : 'Mark attendance'}
      </button>
    </div>
    {message && <p className="mt-4 rounded-md bg-emerald-50 px-3 py-2 text-emerald-700">{message}</p>}
    {error && <p className="mt-4 rounded-md bg-rose-50 px-3 py-2 text-rose-700">{error}</p>}
  </div>
);
};

export default AttendancePanel;