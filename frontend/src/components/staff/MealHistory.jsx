import { useState, useEffect } from 'react';
import axios from 'axios';
import { FaCalendarAlt, FaSearch } from 'react-icons/fa';
import useTable from '../common/useTable';

const MealHistory = () => {
  const [history, setHistory] = useState([]);
  const [filterDate, setFilterDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [rows, controls] = useTable(history, ['date', 'type', 'items']);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      // Reusing the existing meals endpoint. 
      // In a real app, you might want a dedicated /api/meals/history endpoint 
      // that supports range queries (startDate, endDate).
      const url = filterDate 
        ? `http://localhost:5000/api/meals?date=${filterDate}`
        : 'http://localhost:5000/api/meals'; 
        
      const { data } = await axios.get(url);
      
      // We also need stats for these meals to show "Total Booked"
      // This part is a bit heavy on requests (N+1 problem), typically backend should join this data.
      // For this project scale, we'll fetch stats for each unique date found.
      if (data.length > 0) {
        const uniqueDates = [...new Set(data.map(m => m.date))];
        let allStats = {};
        for (const date of uniqueDates) {
            const statRes = await axios.get(`http://localhost:5000/api/bookings/stats?date=${date}`);
            allStats = { ...allStats, ...statRes.data };
        }
        
        // Merge count into meal object
        const mealsWithStats = data.map(meal => ({
            ...meal,
            bookedCount: allStats[meal._id] || 0
        }));
        setHistory(mealsWithStats);
      } else {
        setHistory([]);
      }
    } catch (error) {
      console.error("Error fetching history", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [filterDate]); // Refetch when date changes

  return (
  <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow">
    <div className="flex items-center justify-end gap-3 border-b border-slate-200 px-5 py-3">
      <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} />
      {filterDate && <button onClick={() => setFilterDate('')} className="text-blue-600">Clear</button>}
    </div>
    {loading ? <p className="py-16 text-center text-slate-500">Loading history...</p> : (
      <>
      {controls}
      <div className="overflow-x-auto">
        <table>
          <thead className="bg-slate-50"><tr><th>Date</th><th>Meal</th><th>Menu</th><th>Booked</th><th>Status</th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan="5" className="py-16 text-center text-slate-500">No records found.</td></tr>}
            {rows.map(meal => (
              <tr key={meal._id} className="hover:bg-slate-50">
                <td>{meal.date}</td>
                <td className="font-medium capitalize">{meal.type}</td>
                <td>{meal.items.join(', ')}</td>
                <td className="font-semibold">{meal.bookedCount}</td>
                <td><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">Completed</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </>
    )}
  </div>
);
};

export default MealHistory;