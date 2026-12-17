import { useState, useEffect } from 'react';
import axios from 'axios';
import { FaCalendarCheck, FaUserClock, FaChartBar } from 'react-icons/fa';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

const AttendanceAnalytics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // We'll reuse the main stats endpoint or creating a dedicated one is better
        // For now, assume dashboard stats gives us what we need or we fetch specific
        const { data } = await axios.get('http://localhost:5000/api/admin/stats');
        setStats(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="p-10 text-center">Loading Analytics...</div>;

  return (
  <div className="space-y-6">
    <div className="grid gap-4 md:grid-cols-4">
      {[['Present today', stats?.presentCount], ['Absent today', stats?.absentCount], ['Total students', stats?.totalStudents],
        ['Attendance rate', `${Math.round((stats?.presentCount / stats?.totalStudents) * 100) || 0}%`]].map(([label, value]) => (
        <div key={label} className="rounded-lg border border-slate-200 bg-white p-5 shadow">
          <p className="text-slate-500">{label}</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
        </div>
      ))}
    </div>
    <div className="rounded-lg border border-slate-200 bg-white shadow">
      <h3 className="border-b border-slate-200 px-5 py-4 text-sm font-semibold">Students present, last 7 days</h3>
      <div className="h-80 p-5">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={stats?.attendanceTrend}>
            <CartesianGrid vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis width={32} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip cursor={{ fill: '#f1f5f9' }} />
            <Bar name="Students present" dataKey="count" fill="#2563eb" radius={[3, 3, 0, 0]} barSize={32} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  </div>
);
};

export default AttendanceAnalytics;