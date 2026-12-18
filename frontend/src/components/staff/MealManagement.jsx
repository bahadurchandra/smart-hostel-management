import { useState, useEffect } from 'react';
import axios from '../../utils/api';
import { Diet } from '../common/ui';

const api = '';
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const types = ['breakfast', 'lunch', 'dinner'];
const DEFAULT_CUTOFF = { breakfast: '07:00', lunch: '10:00', dinner: '17:00' };
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
const pretty = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' });
const box = 'rounded-lg border border-slate-200 bg-white shadow';
const btn = 'rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700';
const blank = { date: '', type: 'breakfast', dishIds: [], cutoff: '', maxPlates: '', note: '' };

const DishPicker = ({ dishes, value, onChange }) => (
  <div className="flex flex-wrap gap-2">
    {dishes.length === 0 && <p className="text-slate-500">Add dishes in the Dishes tab first.</p>}
    {dishes.map(d => {
      const on = value.includes(d._id);
      return (
        <button type="button" key={d._id} onClick={() => onChange(on ? value.filter(x => x !== d._id) : [...value, d._id])}
          className={`flex items-center gap-2 rounded-full border px-3 py-1 ${on ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-300 text-slate-600'}`}>
          <Diet diet={d.diet} /> {d.name}
        </button>
      );
    })}
  </div>
);

const MealManagement = () => {
  const [tab, setTab] = useState('daily');
  const [meals, setMeals] = useState([]);
  const [dishes, setDishes] = useState([]);
  const [template, setTemplate] = useState({});
  const [counts, setCounts] = useState({});
  const [form, setForm] = useState(blank);
  const [applyDate, setApplyDate] = useState('');
  const [preview, setPreview] = useState(null);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    const [m, d, t, c] = await Promise.all([
      axios.get(`${api}/meals`), axios.get(`${api}/dishes`), axios.get(`${api}/meals/template`),
      axios.get(`${api}/meals/counts?from=${today()}`),
    ]);
    setMeals(m.data); setDishes(d.data); setCounts(c.data);
    setTemplate(Object.fromEntries(t.data.map(s => [`${s.day}-${s.type}`, s.dishes || []])));
  };
  useEffect(() => { load().catch(console.error); }, []);

  const run = async (call) => {
    try { return await call(); } catch (e) { alert(e.response?.data?.message || 'Something went wrong'); }
  };

  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      if (editing) await axios.put(`${api}/meals/${editing}`, form);
      else await axios.post(`${api}/meals`, form);
      setEditing(null); setForm(blank); await load();
    });
  };

  const fromMeal = (meal) => ({
    date: meal.date, type: meal.type, dishIds: meal.dishes.map(d => d.dishId),
    cutoff: meal.cutoff || '', maxPlates: meal.maxPlates || '', note: meal.note || '',
  });
  const startEdit = (meal) => { setEditing(meal._id); setForm(fromMeal(meal)); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const startCopy = (meal) => { setEditing(null); setForm({ ...fromMeal(meal), date: '' }); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  const remove = (meal) => {
    if (!window.confirm(`Delete ${meal.type} on ${meal.date}? Students who booked it will be notified.`)) return;
    run(async () => { await axios.delete(`${api}/meals/${meal._id}`); await load(); });
  };
  const openPreview = (meal) => run(async () => { const { data } = await axios.get(`${api}/meals/${meal._id}/requirements`); setPreview({ meal, ...data }); });
  const cook = () => run(async () => { const { data } = await axios.post(`${api}/meals/${preview.meal._id}/cook`); alert(data.logs.join('\n')); setPreview(null); await load(); });
  const saveSlot = (day, type) => run(async () => { await axios.post(`${api}/meals/template`, { day, type, dishIds: template[`${day}-${type}`] || [] }); alert('Saved'); });
  const applyWeek = () => run(async () => { const { data } = await axios.post(`${api}/meals/template/apply`, { startDate: applyDate }); alert(data.message); await load(); });

  const upcoming = meals.filter(m => m.date >= today())
    .sort((a, b) => a.date.localeCompare(b.date) || types.indexOf(a.type) - types.indexOf(b.type));

  const chosen = dishes.filter(d => form.dishIds.includes(d._id));
  const vegPlate = chosen.filter(d => d.diet === 'veg').reduce((s, d) => s + d.price, 0);
  const fullPlate = chosen.reduce((s, d) => s + d.price, 0);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <div className="space-y-4">
      <div className="flex gap-6 border-b border-slate-200">
        {[['daily', 'Daily meals'], ['weekly', 'Weekly planner']].map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)} className={`border-b-2 py-2 font-medium ${tab === id ? 'border-blue-600 text-slate-900' : 'border-transparent text-slate-500'}`}>{label}</button>
        ))}
      </div>

      {tab === 'daily' && (
        <>
          <form onSubmit={submit} className={`${box} space-y-3 p-5`}>
            <div className="flex flex-wrap items-end gap-3">
              <label className="text-xs text-slate-500">Date
                <input type="date" required min={today()} disabled={Boolean(editing)} className="mt-1 block" value={form.date} onChange={set('date')} />
              </label>
              <label className="text-xs text-slate-500">Meal
                <select disabled={Boolean(editing)} className="mt-1 block" value={form.type} onChange={set('type')}>{types.map(t => <option key={t}>{t}</option>)}</select>
              </label>
              <label className="text-xs text-slate-500">Booking closes (default {DEFAULT_CUTOFF[form.type]})
                <input type="time" className="mt-1 block" value={form.cutoff} onChange={set('cutoff')} />
              </label>
              <label className="text-xs text-slate-500">Max plates
                <input type="number" min="1" placeholder="No limit" className="mt-1 block w-28" value={form.maxPlates} onChange={set('maxPlates')} />
              </label>
              <label className="min-w-[200px] flex-1 text-xs text-slate-500">Note for students
                <input maxLength={120} placeholder="e.g. Diwali special" className="mt-1 block w-full" value={form.note} onChange={set('note')} />
              </label>
            </div>
            <DishPicker dishes={dishes} value={form.dishIds} onChange={dishIds => setForm({ ...form, dishIds })} />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-600">
                {chosen.length === 0 ? 'Pick the dishes for this meal.' : `Veg plate ₹${vegPlate}${chosen.some(d => d.diet === 'nonveg') ? ` · Non-veg plate ₹${fullPlate}` : ''}`}
                {editing && ' · Editing notifies students who booked this meal.'}
              </p>
              <div className="flex gap-2">
                <button className={btn}>{editing ? 'Save changes' : 'Create meal'}</button>
                {(editing || form.dishIds.length > 0) && <button type="button" className="rounded-md border border-slate-300 px-4 py-2" onClick={() => { setEditing(null); setForm(blank); }}>Clear</button>}
              </div>
            </div>
          </form>

          <div className={`${box} overflow-hidden`}>
            {upcoming.length === 0 && <p className="p-5 text-slate-500">No upcoming meals.</p>}
            {upcoming.map((meal, i) => {
              const c = counts[meal._id] || { veg: 0, nonveg: 0 };
              const booked = c.veg + c.nonveg;
              return (
                <div key={meal._id}>
                  {(i === 0 || upcoming[i - 1].date !== meal.date) && <p className="border-b border-slate-100 bg-slate-50 px-5 py-2 text-xs font-semibold text-slate-500">{pretty(meal.date)}</p>}
                  <div className="flex flex-wrap items-center gap-4 border-b border-slate-100 px-5 py-4">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold capitalize text-slate-900">
                        {meal.type} <span className="text-xs font-normal text-slate-500">closes {meal.cutoff || DEFAULT_CUTOFF[meal.type]}</span>
                        {meal.note && <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">{meal.note}</span>}
                      </p>
                      <p className="mt-1 flex flex-wrap gap-x-3 text-slate-600">
                        {meal.dishes?.length ? meal.dishes.map(d => <span key={d.dishId} className="flex items-center gap-1"><Diet diet={d.diet} />{d.name}</span>) : meal.items.join(', ')}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Veg ₹{meal.price} · Non-veg ₹{meal.nonVegPrice ?? meal.price} · <b className="text-slate-700">{booked}{meal.maxPlates ? ` / ${meal.maxPlates}` : ''} booked</b> ({c.veg} veg, {c.nonveg} non-veg)
                      </p>
                    </div>
                    {meal.cookedAt && <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">Cooked</span>}
                    <div className="flex gap-2">
                      <button onClick={() => openPreview(meal)} className="rounded-md bg-slate-900 px-3 py-2 font-medium text-white">Preview and cook</button>
                      <button onClick={() => startCopy(meal)} className="rounded-md border border-slate-300 px-3 py-2 font-medium">Copy</button>
                      {!meal.cookedAt && (
                        <>
                          <button onClick={() => startEdit(meal)} className="rounded-md border border-slate-300 px-3 py-2 font-medium">Edit</button>
                          <button onClick={() => remove(meal)} className="rounded-md border border-rose-300 px-3 py-2 font-medium text-rose-700">Delete</button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {tab === 'weekly' && (
        <div className="space-y-4">
          <div className={`${box} flex flex-wrap items-center justify-between gap-3 p-5`}>
            <p className="text-slate-500">Pick the Monday of the week to generate.</p>
            <div className="flex gap-2"><input type="date" onChange={e => setApplyDate(e.target.value)} /><button className={btn} onClick={applyWeek}>Generate meals</button></div>
          </div>
          {days.map(day => (
            <div key={day} className={`${box} p-5`}>
              <h3 className="mb-3 text-sm font-semibold">{day}</h3>
              {types.map(type => {
                const key = `${day}-${type}`;
                return (
                  <div key={type} className="mb-3 flex flex-wrap items-start gap-3">
                    <span className="w-24 pt-1 capitalize text-slate-500">{type}</span>
                    <div className="min-w-0 flex-1"><DishPicker dishes={dishes} value={template[key] || []} onChange={ids => setTemplate({ ...template, [key]: ids })} /></div>
                    <button onClick={() => saveSlot(day, type)} className="rounded-md border border-slate-300 px-3 py-1 text-xs font-medium">Save</button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg bg-white p-6 shadow-xl">
            <h3 className="text-base font-semibold capitalize">{preview.meal.type}, {preview.meal.date}</h3>
            {preview.bookingOpen && <p className="mt-2 rounded-md bg-amber-50 px-3 py-2 text-amber-800">Booking is still open, so these numbers can change.</p>}
            <p className="mt-3">{preview.total} booked: <b>{preview.veg}</b> veg, <b>{preview.nonveg}</b> non-veg</p>
            <ul className="mt-2 space-y-1">
              {preview.served.map(s => <li key={s.name} className="flex items-center gap-2"><Diet diet={s.diet} /> {s.name}: {s.servings} servings {!s.hasRecipe && <span className="text-xs text-amber-700">(no recipe)</span>}</li>)}
            </ul>
            <table className="mt-4">
              <thead><tr><th>Ingredient</th><th>Needed</th><th>In stock</th></tr></thead>
              <tbody>
                {preview.ingredients.length === 0 && <tr><td colSpan="3" className="text-slate-500">No ingredients to deduct.</td></tr>}
                {preview.ingredients.map(i => (
                  <tr key={i.id} className={i.short ? 'bg-rose-50' : ''}>
                    <td>{i.name}</td><td>{i.need} {i.unit}</td><td className={i.short ? 'font-semibold text-rose-700' : ''}>{i.stock} {i.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setPreview(null)} className="rounded-md border border-slate-300 px-4 py-2">Close</button>
              <button onClick={cook} disabled={preview.cooked || preview.total === 0} className={btn}>{preview.cooked ? 'Already cooked' : 'Cook and deduct stock'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MealManagement;