import { useState } from 'react';
import Layout from '../common/Layout';
import { PageHeader } from '../common/ui';
import MealManagement from './MealManagement';
import GroceryManagement from './GroceryManagement';
import StaffAttendance from './StaffAttendance';
import KitchenAnalytics from './KitchenAnalytics';
import FeedbackList from './FeedbackList';
import QRScanner from './QRScanner';
import MealHistory from './MealHistory';
import StaffProfile from './StaffProfile';
import DishLibrary from './DishLibrary';

const tabs = [['dashboard', 'Overview'], ['meals', 'Meal planning'], ['inventory', 'Inventory'],
  ['feedback', 'Feedback'], ['history', 'Meal history'], ['profile', 'Profile'],['dishes', 'Dishes and recipes'],];

const StaffDashboard = () => {
  const [activeView, setActiveView] = useState('dashboard');

  return (
    <Layout items={tabs} active={activeView} onSelect={setActiveView}>
      <PageHeader title={tabs.find(([id]) => id === activeView)[1]} />
      {activeView === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <StaffAttendance />
            <QRScanner />
          </div>
          <KitchenAnalytics />
          <FeedbackList limit={5} title="Latest feedback" />
        </div>
      )}
      {activeView === 'meals' && <MealManagement />}
      {activeView === 'inventory' && <GroceryManagement />}
      {activeView === 'feedback' && <FeedbackList limit={0} title="All student feedback" />}
      {activeView === 'dishes' && <DishLibrary />}
      {activeView === 'history' && <MealHistory />}
      {activeView === 'profile' && <StaffProfile />}
    </Layout>
  );
};

export default StaffDashboard;