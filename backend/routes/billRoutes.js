import express from 'express';
import Bill from '../models/Bill.js';
import Booking from '../models/Booking.js';
import Leave from '../models/Leave.js';
import User from '../models/User.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);
const day = d => d.toISOString().slice(0, 10);

router.get('/', async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { studentId: req.user._id };
  res.json(await Bill.find(filter).populate('studentId', 'name room').sort({ month: -1 }));
});

router.post('/generate', authorize('admin'), async (req, res) => {
  const { month } = req.body;
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return res.status(400).json({ message: 'Choose a month' });

  let count = 0;
  for (const student of await User.find({ role: 'student', approved: true })) {
    if (await Bill.exists({ studentId: student._id, month, status: 'paid' })) continue;
    const bookings = await Booking.find({ studentId: student._id, status: 'booked', date: { $regex: `^${month}` } }).populate('mealId', 'price');
    const leaves = await Leave.find({ studentId: student._id, status: 'approved' });
    let gross = 0, rebate = 0;
    for (const b of bookings) {
      const price = b.price ?? b.mealId?.price ?? 0;
      gross += price;
      if (leaves.some(l => b.date >= day(l.startDate) && b.date <= day(l.endDate))) rebate += price;
    }
    await Bill.findOneAndUpdate(
      { studentId: student._id, month },
      { meals: bookings.length, gross, rebate, total: gross - rebate },
      { upsert: true });
    count++;
  }
  res.json({ message: `${count} bills generated` });
});

router.patch('/:id/paid', authorize('admin'), async (req, res) => {
  const bill = await Bill.findByIdAndUpdate(req.params.id, { status: 'paid', paidAt: new Date() }, { new: true });
  bill ? res.json(bill) : res.status(404).json({ message: 'Bill not found' });
});

router.post('/:id/pay', authorize('student'), async (req, res) => {
  if (process.env.DEMO_PAYMENTS !== 'true') return res.status(403).json({ message: 'Demo payments are turned off' });
  const { method } = req.body;
  if (!['UPI', 'Card', 'Net banking'].includes(method)) return res.status(400).json({ message: 'Choose a payment method' });

  const bill = await Bill.findOneAndUpdate(
    { _id: req.params.id, studentId: req.user._id, status: 'unpaid' },
    { status: 'paid', paidAt: new Date(), method, txnId: `DEMO-${Date.now()}` },
    { new: true });
  bill ? res.json(bill) : res.status(400).json({ message: 'Bill not found or already paid' });
});

export default router;