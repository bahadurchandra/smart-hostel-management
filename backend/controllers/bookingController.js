import Booking from '../models/Booking.js';
import Meal from '../models/Meal.js';
import { cutoffOf } from '../utils/cutoff.js';

// @desc    Book or Skip a meal
// @route   POST /api/bookings
export const toggleBooking = async (req, res) => {
  const { mealId, status } = req.body;
  try {
    const meal = await Meal.findById(mealId);
    if (!meal) return res.status(404).json({ message: 'Meal not found' });
    if (!['booked', 'skipped'].includes(status)) return res.status(400).json({ message: 'Invalid status' });

    
    if (new Date() >= cutoffOf(meal)) {
      return res.status(400).json({ message: 'Booking is closed for this meal' });
    }

    if (status === 'booked' && meal.maxPlates) {
  const taken = await Booking.countDocuments({ mealId, status: 'booked', studentId: { $ne: req.user._id } });
  if (taken >= meal.maxPlates) return res.status(400).json({ message: 'This meal is full' });
}

    const hasNonVeg = meal.dishes.some(d => d.diet === 'nonveg');
    const diet = hasNonVeg && !req.user.vegOnly && req.body.diet === 'nonveg' ? 'nonveg' : 'veg';
    const price = diet === 'nonveg' ? (meal.nonVegPrice ?? meal.price) : meal.price;

    const booking = await Booking.findOneAndUpdate(
      { studentId: req.user._id, mealId },
      { status, diet, price, date: meal.date, type: meal.type },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get my bookings
// @route   GET /api/bookings/my
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ studentId: req.user._id });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ADD THIS AT THE BOTTOM

// @desc    Get booking counts for kitchen staff
// @route   GET /api/bookings/stats
export const getBookingStats = async (req, res) => {
  try {
    const { date } = req.query; // Format YYYY-MM-DD
    
    // 1. Find all bookings for this date that are "booked" (not skipped)
    const bookings = await Booking.find({ 
      date: date, 
      status: 'booked' 
    });

    // 2. Count them by mealId
    // Result format: { "mealId1": 15, "mealId2": 40 }
    const stats = {};
    bookings.forEach(b => {
      const id = b.mealId.toString();
      stats[id] = (stats[id] || 0) + 1;
    });

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};