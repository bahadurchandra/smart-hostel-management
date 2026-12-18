import { useState, useEffect } from 'react';
import axios from '../../utils/api';
import { Diet } from '../common/ui';

const api = '';
const ist = (d = new Date()) => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
const TIMES = { breakfast: '07:00', lunch: '10:00', dinner: '17:00' };
const deadlineOf = (m) => new Date(`${m.date}T${m.cutoff || TIMES[m.type]}:00+05:30`);

const MealView = () => {
  const [meals, setMeals] = useState([]);
  const [bookings, setBookings] = useState({});
  const [counts, setCounts] = useState({});
  const [vegOnly, setVegOnly] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [now, setNow] = useState(new Date());

  const loadCounts = () => axios.get(`${api}/meals/counts?from=${ist()}`).then(r => setCounts(r.data)).catch(console.error);

  useEffect(() => { const t = setInterval(() => setNow(new Date()), 60000); return () => clearInterval(t); }, []);

  useEffect(() => {
    Promise.all([axios.get(`${api}/meals`), axios.get(`${api}/bookings/my`), axios.get(`${api}/meals/diet`)])
      .then(([m, b, d]) => {
        setMeals(m.data);
        setBookings(Object.fromEntries(b.data.map(x => [x.mealId, x])));
        setVegOnly(d.data.vegOnly);
      }).catch(console.error);
    loadCounts();
  }, []);

  const book = async (mealId, status, diet) => {
    try {
      const { data } = await axios.post(`${api}/bookings`, { mealId, status, diet });
      setBookings(prev => ({ ...prev, [mealId]: data }));
      loadCounts();
    } catch (error) { alert(error.response?.data?.message || 'Booking failed'); }
  };

  const toggleVeg = async (value) => {
    await axios.patch(`${api}/meals/diet`, { vegOnly: value });
    setVegOnly(value);
  };

  const timeLeft = (m) => {
    const diff = deadlineOf(m) - now;
    const h = Math.floor(diff / 3600000);
    return h > 24 ? `${Math.floor(h / 24)} days left` : `${h}h ${Math.floor((diff % 3600000) / 60000)}m left`;
  };

  const tomorrow = ist(new Date(Date.now() + 86400000));
  const shown = (showAll ? meals.filter(m => m.date >= ist()) : meals.filter(m => m.date === tomorrow))
    .sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2">
          <input type="checkbox" checked={vegOnly} onChange={e => toggleVeg(e.target.checked)} /> I eat vegetarian only
        </label>
        <button onClick={() => setShowAll(!showAll)} className="rounded-md border border-slate-300 bg-white px-3 py-2 font-medium">{showAll ? 'Tomorrow only' : 'See full menu'}</button>
      </div>

      {shown.length === 0 && <p className="rounded-lg border border-slate-200 bg-white py-16 text-center text-slate-500">No meals posted yet.</p>}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {shown.map(meal => {
          const mine = bookings[meal._id];
          const open = now < deadlineOf(meal);
          const c = counts[meal._id] || { veg: 0, nonveg: 0 };
          const left = meal.maxPlates ? meal.maxPlates - c.veg - c.nonveg : null;
          const full = left !== null && left <= 0 && mine?.status !== 'booked';
          const hasVeg = !meal.dishes?.length || meal.dishes.some(d => d.diet === 'veg');
          const hasNonVeg = meal.dishes?.some(d => d.diet === 'nonveg') && !vegOnly;
          const plates = [];
          if (hasVeg) plates.push(['veg', hasNonVeg ? 'Veg' : 'Book', meal.price]);
          if (hasNonVeg) plates.push(['nonveg', 'Non-veg', meal.nonVegPrice ?? meal.price]);

          return (
            <div key={meal._id} className="flex flex-col rounded-lg border border-slate-200 bg-white p-5 shadow">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold capitalize">{meal.type}</h3>
                <span className="text-xs text-slate-500">{meal.date}</span>
              </div>
              {meal.note && <p className="mt-2 w-fit rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">{meal.note}</p>}
              <ul className="mt-3 flex-1 space-y-1">
                {meal.dishes?.length
                  ? meal.dishes.filter(d => !(vegOnly && d.diet === 'nonveg')).map(d => <li key={d.dishId} className="flex items-center gap-2"><Diet diet={d.diet} /> {d.name}</li>)
                  : <li>{meal.items.join(', ')}</li>}
              </ul>
              <p className={`my-3 text-xs ${open ? 'text-amber-700' : 'text-slate-400'}`}>
                {open ? timeLeft(meal) : 'Booking closed'}
                {open && left !== null && ` · ${Math.max(left, 0)} plates left`}
              </p>
              {open && full && <p className="rounded-md bg-slate-100 py-2 text-center font-medium text-slate-600">Meal is full</p>}
              {open && !full && plates.length === 0 && <p className="text-slate-500">No vegetarian option in this meal.</p>}
              {open && !full && plates.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {plates.map(([diet, label, price]) => {
                    const on = mine?.status === 'booked' && mine.diet === diet;
                    return (
                      <button key={diet} onClick={() => book(meal._id, 'booked', diet)}
                        className={`flex-1 rounded-md border py-2 font-medium ${on ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 hover:bg-slate-50'}`}>
                        {on ? `${label} booked` : `${label} · ₹${price}`}
                      </button>
                    );
                  })}
                  <button onClick={() => book(meal._id, 'skipped', 'veg')}
                    className={`flex-1 rounded-md border py-2 font-medium ${mine?.status === 'skipped' ? 'border-slate-800 bg-slate-800 text-white' : 'border-slate-300 hover:bg-slate-50'}`}>
                    {mine?.status === 'skipped' ? 'Skipped' : 'Skip'}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MealView;