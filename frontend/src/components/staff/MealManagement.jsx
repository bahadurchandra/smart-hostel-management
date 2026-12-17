import { useState, useEffect } from 'react';
import axios from 'axios';
import { Diet } from '../common/ui';

const api = 'http://localhost:5000/api';
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const types = ['breakfast', 'lunch', 'dinner'];
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
const box = 'rounded-lg border border-slate-200 bg-white shadow';
const btn = 'rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700';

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
  const [form, setForm] = useState({ date: '', type: 'breakfast', dishIds: [], price: '', nonVegPrice: '' });
  const [applyDate, setApplyDate] = useState('');
  const [preview, setPreview] = useState(null);
  const [editing, setEditing] = useState(null);
  const blank = { date: '', type: 'breakfast', dishIds: [], price: '', nonVegPrice: '' };

  const load = async () => {
    const [m, d, t] = await Promise.all([axios.get(`${api}/meals`), axios.get(`${api}/dishes`), axios.get(`${api}/meals/template`)]);
    setMeals(m.data); setDishes(d.data);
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

const startEdit = (meal) => {
  setEditing(meal._id);
  setForm({ date: meal.date, type: meal.type, dishIds: meal.dishes.map(d => d.dishId), price: '', nonVegPrice: '' });
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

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
            <div className="flex flex-wrap gap-2">
              <input type="date" required min={today()} value={form.date} disabled={Boolean(editing)}
               onChange={e => setForm({ ...form, date: e.target.value })} />
              <select value={form.type} disabled={Boolean(editing)} onChange={e => setForm({ ...form, type: e.target.value })}>{types.map(t => <option key={t}>{t}</option>)}</select>
              <input type="number" min="0" className="w-32" placeholder="Veg ₹ (auto)" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
              <input type="number" min="0" className="w-36" placeholder="Non-veg ₹ (auto)" value={form.nonVegPrice} onChange={e => setForm({ ...form, nonVegPrice: e.target.value })} />
              <button className={btn}>{editing ? 'Save changes' : 'Create meal'}</button>
{editing && <button type="button" className="rounded-md border border-slate-300 px-4 py-2" onClick={() => { setEditing(null); setForm(blank); }}>Cancel</button>}
            </div>
            <DishPicker dishes={dishes} value={form.dishIds} onChange={dishIds => setForm({ ...form, dishIds })} />
            <p className="text-xs text-slate-500">Leave prices blank to add up the dish prices automatically.{editing && ' Editing notifies students who booked this meal.'}</p>
          </form>

          <div className={`${box} divide-y divide-slate-100`}>
            {upcoming.length === 0 && <p className="p-5 text-slate-500">No upcoming meals.</p>}
            {upcoming.map(meal => (
              <div key={meal._id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold capitalize text-slate-900">{meal.type} <span className="text-xs font-normal text-slate-500">{meal.date}</span></p>
                  <p className="mt-1 flex flex-wrap gap-x-3 text-slate-600">
                    {meal.dishes?.length ? meal.dishes.map(d => <span key={d.dishId} className="flex items-center gap-1"><Diet diet={d.diet} />{d.name}</span>) : meal.items.join(', ')}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Veg ₹{meal.price} · Non-veg ₹{meal.nonVegPrice ?? meal.price}</p>
                </div>
                {meal.cookedAt && <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">Cooked</span>}
                <div className="flex gap-2">
  <button onClick={() => openPreview(meal)} className="rounded-md bg-slate-900 px-3 py-2 font-medium text-white">Preview and cook</button>
  {!meal.cookedAt && (
    <>
      <button onClick={() => startEdit(meal)} className="rounded-md border border-slate-300 px-3 py-2 font-medium">Edit</button>
      <button onClick={() => remove(meal)} className="rounded-md border border-rose-300 px-3 py-2 font-medium text-rose-700">Delete</button>
    </>
  )}
</div>
              </div>
            ))}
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