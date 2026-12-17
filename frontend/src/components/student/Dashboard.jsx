import { useState } from 'react';
import Layout from '../common/Layout';
import { PageHeader } from '../common/ui';
import MealView from './MealView';
import AttendancePanel from './AttendancePanel';
import QRCodeTicket from './QRCodeTicket';
import FeedbackForm from './FeedbackForm';
import StudentProfile from './StudentProfile';
import StudentNoticeBoard from './StudentNoticeBoard';
import RoomHub from './RoomHub';
import LeaveRequest from './LeaveRequest';
import AttendanceCalendar from './AttendanceCalendar';
import PassQR from '../common/PassQR';
import RoomRequest from './RoomRequest';
import Bills from '../common/Bills';

const tabs = [['dashboard', 'Overview'], ['meals', 'Meals'], ['room', 'My room'],
  ['leaves', 'Leaves'], ['notices', 'Notices'], ['profile', 'Profile'],['bills', 'Mess bills']];

const StudentDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <Layout items={tabs} active={activeTab} onSelect={setActiveTab}>
      <PageHeader title={tabs.find(([id]) => id === activeTab)[1]}>
        <p className="text-slate-500">Hostel entry closes at 9:00 PM</p>
      </PageHeader>

      {activeTab === 'dashboard' && (
        <div className="grid items-start gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <AttendancePanel />
            <AttendanceCalendar/>
            <FeedbackForm />
          </div>
          <QRCodeTicket />
        </div>
      )}
      {activeTab === 'meals' && <MealView />}
      {activeTab === 'room' && <><RoomRequest /><RoomHub /></>}
      {activeTab === 'leaves' && (
  <div className="space-y-6">
    <PassQR kind="gate" title="Gate pass" empty="A gate pass appears on the days of an approved leave." />
    <LeaveRequest />
  </div>
)}
      {activeTab === 'notices' && <StudentNoticeBoard />}
      {activeTab === 'profile' && <StudentProfile />}
      {activeTab === 'bills' && <Bills />}
    </Layout>
  );
};

export default StudentDashboard;