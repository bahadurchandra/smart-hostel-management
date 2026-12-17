import { useEffect, useState } from 'react';
import axios from 'axios';
import { Diet } from '../common/ui';

const api = 'http://localhost:5000/api';
const empty = { name: '', diet: 'veg', price: 0, recipe: [] };
const box = 'rounded-lg border border-slate-200 bg-white shadow';
const unitFor = (u = '') => (/^(kg|g)/i.test(u) ? 'g' : /^(l|lit|ml)/i.test(u) ? 'ml' : 'pcs');

export default function DishLibrary() {
  const [dishes, setDishes] = useState([]);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    const [d, i] = await Promise.all([axios.get(`${api}/dishes`), axios.get(`${api}/grocery`)]);
    setDishes(d.data); setItems(i.data);
  };
  useEffect(() => { load().catch(console.error); }, []);

  const setRow = (index, changes) => setForm({ ...form, recipe: form.recipe.map((r, i) => (i === index ? { ...r, ...changes } : r)) });

  const save = async (e) => {
    e.preventDefault();
    const body = { ...form, price: Number(form.price), recipe: form.recipe.filter(r => r.item).map(r => ({ item: r.item, qty: Number(r.qty), unit: r.unit })) };
    try {
      editing ? await axios.put(`${api}/dishes/${editing}`, body) : await axios.post(`${api}/dishes`, body);
      setForm(empty); setEditing(null); load();
    } catch (error) { alert(error.response?.data?.message || 'Could not save dish'); }
  };

  const edit = (d) => {
    setEditing(d._id);
    setForm({ name: d.name, diet: d.diet, price: d.price, recipe: d.recipe.filter(r => r.item).map(r => ({ item: r.item._id, qty: r.qty, unit: r.unit })) });
  };

  const remove = async (d) => {
    if (window.confirm(`Delete ${d.name}?`)) { await axios.delete(`${api}/dishes/${d._id}`); load(); }
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <form onSubmit={save} className={`${box} space-y-3 p-5`}>
        <h2 className="text-sm font-semibold">{editing ? 'Edit dish' : 'New dish'}</h2>
        <div className="flex flex-wrap gap-2">
          <input required placeholder="Dish name, e.g. Pulav" className="min-w-0 flex-1" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <select value={form.diet} onChange={e => setForm({ ...form, diet: e.target.value })}>
            <option value="veg">Veg</option>
            <option value="nonveg">Non-veg</option>
          </select>
          <input type="number" min="0" className="w-24" placeholder="Price ₹" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
        </div>
        <p className="text-xs text-slate-500">Ingredients for ONE serving</p>
        {form.recipe.map((r, i) => (
          <div key={i} className="flex gap-2">
            <select className="min-w-0 flex-1" value={r.item} onChange={e => setRow(i, { item: e.target.value, unit: unitFor(items.find(x => x._id === e.target.value)?.unit) })}>
              <option value="">Ingredient</option>
              {items.map(x => <option key={x._id} value={x._id}>{x.name} ({x.unit})</option>)}
            </select>
            <input type="number" min="0" step="any" className="w-20" value={r.qty} onChange={e => setRow(i, { qty: e.target.value })} />
            <select value={r.unit} onChange={e => setRow(i, { unit: e.target.value })}>
              {['g', 'kg', 'ml', 'l', 'pcs'].map(u => <option key={u}>{u}</option>)}
            </select>
            <button type="button" className="px-2 text-rose-600" onClick={() => setForm({ ...form, recipe: form.recipe.filter((_, j) => j !== i) })}>Remove</button>
          </div>
        ))}
        <button type="button" className="text-blue-600" onClick={() => setForm({ ...form, recipe: [...form.recipe, { item: '', qty: '', unit: 'g' }] })}>+ Add ingredient</button>
        <div className="flex gap-2 pt-2">
          <button className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white">{editing ? 'Update dish' : 'Save dish'}</button>
          {editing && <button type="button" className="rounded-md border border-slate-300 px-4 py-2" onClick={() => { setEditing(null); setForm(empty); }}>Cancel</button>}
        </div>
      </form>

      <div className={`${box} divide-y divide-slate-100`}>
        {dishes.length === 0 && <p className="p-5 text-slate-500">No dishes yet.</p>}
        {dishes.map(d => (
          <div key={d._id} className="flex items-start justify-between gap-3 px-5 py-4">
            <div>
              <p className="flex items-center gap-2 font-semibold text-slate-900"><Diet diet={d.diet} /> {d.name} <span className="font-normal text-slate-500">₹{d.price}</span></p>
              <p className="mt-1 text-slate-500">{d.recipe.filter(r => r.item).map(r => `${r.item.name} ${r.qty} ${r.unit}`).join(', ') || 'No recipe yet'}</p>
            </div>
            <div className="flex gap-3 text-xs">
              <button className="text-blue-600" onClick={() => edit(d)}>Edit</button>
              <button className="text-rose-600" onClick={() => remove(d)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}