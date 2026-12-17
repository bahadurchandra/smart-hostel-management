import { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import Layout from '../common/Layout';
import { PageHeader, Card } from '../common/ui';
import UserManagement from './UserManagement';
import GeoSettings from './GeoSettings';
import NoticeBoard from './NoticeBoard';
import FeedbackAnalysis from './FeedbackAnalysis';
import IssueResolution from './IssueResolution';
import AttendanceAnalytics from './AttendanceAnalytics';
import VisitorManagement from './VisitorManagement';
import LeaveApproval from './LeaveApproval';
import { FaUsers, FaUtensils, FaUserCheck, FaUserTimes } from 'react-icons/fa';
import RoomManagement from './RoomManagement';
import Bills from '../common/Bills';

const tabs = [['overview', 'Overview'], ['users', 'Users'], ['visitors', 'Visitors'], ['leaves', 'Leave requests'],
  ['analytics', 'Attendance'], ['map', 'Geofence'], ['communication', 'Communication'], ['issues', 'Issues'],['rooms', 'Rooms'],['bills', 'Mess bills']];
const emptyStudent = { name: '', email: '', password: 'password123', room: '' };

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [newStudent, setNewStudent] = useState(emptyStudent);

  const fetchStats = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/admin/stats');
      setStats(data);
    } catch (error) {
      console.error("Error fetching stats", error);
    }
  };

  useEffect(() => { fetchStats(); }, []);

  const handleAddStudent = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/admin/add-student', newStudent);
      alert("✅ Student Added Successfully!");
      setShowAddStudent(false);
      setNewStudent(emptyStudent);
      fetchStats();
    } catch (error) {
      alert("Error: " + (error.response?.data?.message || error.message));
    }
  };

  const field = (key, placeholder, type = 'text') => (
    <input type={type} placeholder={placeholder} required className="w-full"
      onChange={e => setNewStudent({ ...newStudent, [key]: e.target.value })} />
  );

  return (
    <Layout items={tabs} active={activeTab} onSelect={setActiveTab}>
      <PageHeader title={tabs.find(([id]) => id === activeTab)[1]}>
        {activeTab === 'overview' && stats && (
          <button onClick={() => setShowAddStudent(true)} className="rounded-md bg-blue-600 px-3 py-2 font-medium text-white hover:bg-blue-700">Add student</button>
        )}
      </PageHeader>

      {activeTab === 'overview' && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
  {[
    ['Total students', stats.totalStudents, FaUsers, 'bg-blue-50 text-blue-600'],
    ['Meals today', stats.mealBookings, FaUtensils, 'bg-amber-50 text-amber-600'],
    ['Present today', stats.presentCount, FaUserCheck, 'bg-emerald-50 text-emerald-600'],
    ['Absent today', stats.absentCount, FaUserTimes, 'bg-rose-50 text-rose-600'],
  ].map(([label, value, Icon, tone]) => (
    <div key={label} className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-5 shadow">
      <div>
        <p className="text-slate-500">{label}</p>
        <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">{value}</p>
      </div>
      <span className={`grid h-11 w-11 place-items-center rounded-lg text-lg ${tone}`}><Icon /></span>
    </div>
  ))}
</div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card title="Attendance trend" className="lg:col-span-2">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.attendanceTrend}>
                    <CartesianGrid vertical={false} stroke="#e4e4e7" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis width={32} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{ fill: '#f4f4f5' }} />
                    <Bar dataKey="count" fill="#2563eb" radius={[3, 3, 0, 0]} barSize={28} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
            <Card title="Absent students">
              {stats.onLeave?.map(s => <p key={s._id} className="flex justify-between py-2">{s.name}<span className="text-amber-700">On leave</span></p>)}
              <div className="max-h-64 divide-y divide-gray-100 overflow-y-auto">
                {stats.absentees.length === 0 ? <p className="text-gray-500">Everyone is present.</p> : stats.absentees.map(s => (
                  <div key={s._id} className="flex justify-between py-2.5">
                    <span className="flex items-center gap-3 font-medium text-gray-900">
  <span className="grid h-8 w-8 place-items-center rounded-full bg-rose-50 text-xs font-semibold text-rose-600">{s.name?.charAt(0)}</span>
  {s.name}
</span>
                    <span className="text-gray-500">Room {s.room || 'N/A'}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {showAddStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleAddStudent} className="w-full max-w-sm space-y-3 rounded-lg bg-white p-6 shadow-xl">
            <h3 className="text-base font-semibold">Add student</h3>
            {field('name', 'Full name')}
            {field('email', 'Email', 'email')}
            {field('room', 'Room number')}
            <p className="text-xs text-gray-500">Default password: password123</p>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAddStudent(false)} className="rounded-md border border-gray-300 px-3 py-2 font-medium hover:bg-gray-50">Cancel</button>
              <button type="submit" className="rounded-md bg-blue-600 px-3 py-2 font-medium text-white hover:bg-blue-700">Create student</button>
            </div>
          </form>
        </div>
      )}

      {activeTab === 'users' && <UserManagement />}
      {activeTab === 'visitors' && <VisitorManagement />}
      {activeTab === 'leaves' && <LeaveApproval />}
      {activeTab === 'analytics' && <AttendanceAnalytics />}
      {activeTab === 'map' && <div className="h-[640px]"><GeoSettings /></div>}
      {activeTab === 'communication' && <div className="grid items-start gap-6 xl:grid-cols-2"><NoticeBoard /><FeedbackAnalysis /></div>}
      {activeTab === 'rooms' && <RoomManagement />}
{activeTab === 'issues' && <IssueResolution />}
{activeTab === 'bills' && <Bills />}
    </Layout>
  );
};

export default AdminDashboard;