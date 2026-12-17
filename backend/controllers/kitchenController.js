import Meal from '../models/Meal.js';
import Booking from '../models/Booking.js';
import Dish from '../models/Dish.js';
import GroceryItem from '../models/GroceryItem.js';
import Notification from '../models/Notification.js';
import { convert } from '../utils/units.js';

const CUTOFF = { breakfast: '07', lunch: '10', dinner: '17' };

const needs = async (meal) => {
  const bookings = await Booking.find({ mealId: meal._id, status: 'booked' }).select('diet');
  const total = bookings.length;
  const nonveg = bookings.filter(b => b.diet === 'nonveg').length;
  const dishes = await Dish.find({ _id: { $in: meal.dishes.map(d => d.dishId) } }).populate('recipe.item');
  const need = new Map();

  const served = dishes.map(d => {
    const servings = d.diet === 'veg' ? total : nonveg;
    for (const r of d.recipe) {
      if (!r.item) continue;
      const key = String(r.item._id);
      const row = need.get(key) || { item: r.item, qty: 0 };
      row.qty += convert(r.qty * servings, r.unit, r.item.unit);
      need.set(key, row);
    }
    return { name: d.name, diet: d.diet, servings, hasRecipe: d.recipe.length > 0 };
  });

  const ingredients = [...need.values()].map(({ item, qty }) => ({
    id: item._id, name: item.name, unit: item.unit,
    need: Math.round(qty * 1000) / 1000, stock: item.quantity, short: qty > item.quantity,
  }));
  return { total, veg: total - nonveg, nonveg, served, ingredients };
};

export const getRequirements = async (req, res) => {
  const meal = await Meal.findById(req.params.id);
  if (!meal) return res.status(404).json({ message: 'Meal not found' });
  const bookingOpen = new Date() < new Date(`${meal.date}T${CUTOFF[meal.type]}:00:00+05:30`);
  res.json({ ...(await needs(meal)), bookingOpen, cooked: Boolean(meal.cookedAt) });
};

export const cookMeal = async (req, res) => {
  const meal = await Meal.findById(req.params.id);
  if (!meal) return res.status(404).json({ message: 'Meal not found' });
  const r = await needs(meal);
  if (r.total === 0) return res.status(400).json({ message: 'No bookings found. Cannot cook an empty meal.' });

  const claimed = await Meal.findOneAndUpdate({ _id: meal._id, cookedAt: null }, { cookedAt: new Date() });
  if (!claimed) return res.status(400).json({ message: 'This meal has already been cooked' });

  const logs = r.served.filter(s => !s.hasRecipe).map(s => `No recipe set for ${s.name}`);
  for (const line of r.ingredients) {
    const item = await GroceryItem.findById(line.id);
    const used = Math.min(item.quantity, line.need);
    item.quantity = Math.round((item.quantity - used) * 1000) / 1000;
    item.usageHistory.push({ changeAmount: -used, action: 'cooked_meal', performedBy: req.user._id, notes: `${meal.type} ${meal.date}` });
    item.lastUpdated = Date.now();
    await item.save();
    logs.push(line.short ? `${item.name}: only ${used} ${item.unit} was in stock (needed ${line.need})` : `Deducted ${line.need} ${item.unit} of ${item.name}`);
    if (item.quantity <= item.minLevel) {
      await Notification.create({ recipientRole: 'staff', type: 'alert', title: 'Low stock', message: `${item.name}: ${item.quantity} ${item.unit} left` });
    }
  }
  res.json({ message: 'Inventory updated', logs, studentCount: r.total });
};