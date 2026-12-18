import Meal from '../models/Meal.js';
import Booking from '../models/Booking.js';
import WeeklyMenu from '../models/WeeklyMenu.js';
import Notification from '../models/Notification.js';
import Dish from '../models/Dish.js';
import User from '../models/User.js';


const plan = async (dishIds = []) => {
  const dishes = await Dish.find({ _id: { $in: dishIds } });
  return {
    dishes: dishes.map(d => ({ dishId: d._id, name: d.name, diet: d.diet })),
    items: dishes.map(d => d.name),
    price: dishes.filter(d => d.diet === 'veg').reduce((s, d) => s + d.price, 0),
    nonVegPrice: dishes.reduce((s, d) => s + d.price, 0),
  };
};
const given = (v, auto) => (v === '' || v == null ? auto : Number(v));
const extras = (b) => ({
  cutoff: /^([01]\d|2[0-3]):[0-5]\d$/.test(b.cutoff) ? b.cutoff : undefined,
  maxPlates: Number(b.maxPlates) > 0 ? Number(b.maxPlates) : undefined,
  note: String(b.note || '').trim().slice(0, 120) || undefined,
});

// @desc    Add a meal to the menu (Staff only)
// @route   POST /api/meals
export const addMeal = async (req, res) => {
  const { date, type, dishIds, price, nonVegPrice } = req.body;
  try {
    const p = await plan(dishIds);
    if (p.dishes.length === 0) return res.status(400).json({ message: 'Choose at least one dish' });
    const meal = await Meal.create({ date, type, ...p,...extras(req.body), price: given(price, p.price), nonVegPrice: given(nonVegPrice, p.nonVegPrice), createdBy: req.user._id });
    res.status(201).json(meal);
  } catch (error) {
    res.status(400).json({ message: 'Meal already exists for this slot or invalid data' });
  }
};



// @desc    Get meals for a specific date (or all upcoming)
// @route   GET /api/meals
export const getMeals = async (req, res) => {
  try {
    // If date is provided in query (?date=2023-10-25), filter by it. Otherwise get all.
    const filter = req.query.date ? { date: req.query.date } : {};
    const meals = await Meal.find(filter).sort({ date: 1 });
    res.json(meals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get the weekly template
// @route   GET /api/meals/template
export const getTemplate = async (req, res) => {
  try {
    const template = await WeeklyMenu.find({}).sort({ day: 1 });
    res.json(template);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Save/Update a template slot
// @route   POST /api/meals/template
export const updateTemplate = async (req, res) => {
  const { day, type, dishIds } = req.body;
  try {
    const p = await plan(dishIds);
    res.json(await WeeklyMenu.findOneAndUpdate({ day, type }, { dishes: dishIds, items: p.items }, { new: true, upsert: true }));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getDiet = (req, res) => res.json({ vegOnly: Boolean(req.user.vegOnly) });
export const setDiet = async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { vegOnly: Boolean(req.body.vegOnly) });
  res.json({ vegOnly: Boolean(req.body.vegOnly) });
};

// @desc    Apply template to a specific week
// @route   POST /api/meals/template/apply
export const applyTemplate = async (req, res) => {
  const { startDate } = req.body; // e.g., "2025-12-22" (Must be a Monday ideally)
  
  try {
    const templates = await WeeklyMenu.find({});
    if (templates.length === 0) return res.status(400).json({ message: "No template defined yet." });

    const start = new Date(startDate);
    const logs = [];

    // Helper to add days to a date
    const addDays = (date, days) => {
      const result = new Date(date);
      result.setDate(result.getDate() + days);
      return result.toISOString().split('T')[0];
    };

    // Map day names to index (0 = Sunday, 1 = Monday...)
    // But our input start date is the reference.
    // Let's assume startDate is the anchor and we calculate dates relative to it.
    // Ideally, UI passes startDate as the date for 'Monday'.
    
    const dayMap = { 'Monday': 0, 'Tuesday': 1, 'Wednesday': 2, 'Thursday': 3, 'Friday': 4, 'Saturday': 5, 'Sunday': 6 };

    for (const temp of templates) {
      const dayIndex = dayMap[temp.day];
      if (dayIndex !== undefined) {
        const targetDate = addDays(start, dayIndex);
        
        // Check if meal already exists
        const exists = await Meal.findOne({ date: targetDate, type: temp.type });
        
        if (!exists) {
          const p = await plan(temp.dishes);
if (p.dishes.length === 0) { logs.push(`Skipped ${temp.day} ${temp.type} - no dishes`); continue; }
await Meal.create({ date: targetDate, type: temp.type, ...p, createdBy: req.user._id });
          logs.push(`Created ${temp.day} ${temp.type} (${targetDate})`);
        } else {
          logs.push(`Skipped ${temp.day} ${temp.type} (${targetDate}) - Already exists`);
        }
      }
    }

    // Create a notification for staff
    await Notification.create({
        recipientRole: 'staff',
        title: 'Weekly Menu Applied',
        message: `Menu for week starting ${startDate} has been generated.`,
        type: 'info'
    });

    res.json({ message: 'Template applied successfully', logs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const tell = async (meal, title, message) => {
  const booked = await Booking.find({ mealId: meal._id, status: 'booked' }).select('studentId');
  if (booked.length) {
    await Notification.insertMany(booked.map(b => ({ recipient: b.studentId, type: 'warning', title, message })));
  }
};
const label = (meal) => `${meal.type[0].toUpperCase()}${meal.type.slice(1)} on ${meal.date}`;

export const updateMeal = async (req, res) => {
  try {
    const meal = await Meal.findById(req.params.id);
    if (!meal) return res.status(404).json({ message: 'Meal not found' });
    if (meal.cookedAt) return res.status(400).json({ message: 'This meal is already cooked and cannot be changed' });

    const { dishIds, price, nonVegPrice } = req.body;
    const p = await plan(dishIds);
    if (p.dishes.length === 0) return res.status(400).json({ message: 'Choose at least one dish' });

    Object.assign(meal, { dishes: p.dishes, items: p.items, price: given(price, p.price), nonVegPrice: given(nonVegPrice, p.nonVegPrice) ,...extras(req.body), });
    await meal.save();

    if (!p.dishes.some(d => d.diet === 'nonveg')) {
      await Booking.updateMany({ mealId: meal._id, diet: 'nonveg' }, { diet: 'veg' });
    }
    await Booking.updateMany({ mealId: meal._id, diet: 'veg' }, { price: meal.price });
    await Booking.updateMany({ mealId: meal._id, diet: 'nonveg' }, { price: meal.nonVegPrice ?? meal.price });

    await tell(meal, `${label(meal)} was updated`, `New menu: ${p.items.join(', ')}. Please check your booking.`);
    res.json(meal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteMeal = async (req, res) => {
  try {
    const meal = await Meal.findById(req.params.id);
    if (!meal) return res.status(404).json({ message: 'Meal not found' });
    const served = await Booking.exists({ mealId: meal._id, usedAt: { $ne: null } });
    if (meal.cookedAt || served) return res.status(400).json({ message: 'Cooked or served meals cannot be deleted' });

    await tell(meal, `${label(meal)} was cancelled`, 'The meal was removed from the menu and you will not be charged.');
    await Booking.deleteMany({ mealId: meal._id });
    await meal.deleteOne();
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCounts = async (req, res) => {
  const rows = await Booking.aggregate([
    { $match: { status: 'booked', date: { $gte: String(req.query.from || '') } } },
    { $group: { _id: { meal: '$mealId', diet: '$diet' }, n: { $sum: 1 } } },
  ]);
  const out = {};
  rows.forEach(r => {
    const id = String(r._id.meal);
    out[id] = out[id] || { veg: 0, nonveg: 0 };
    out[id][r._id.diet] = r.n;
  });
  res.json(out);
};