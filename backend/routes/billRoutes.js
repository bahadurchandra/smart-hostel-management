import express from 'express';
import Bill from '../models/Bill.js';
import Booking from '../models/Booking.js';
import Leave from '../models/Leave.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

const day = d => d.toISOString().slice(0, 10);
const money = n => Math.round(Number(n) * 100) / 100;
const totalOf = b => Math.max(0, money(b.gross - b.rebate + b.adjustments.reduce((s, a) => s + a.amount, 0)));
const clean = (list = []) => list.slice(0, 20)
  .map(a => ({ label: String(a.label || '').trim().slice(0, 60), amount: money(a.amount) }))
  .filter(a => a.label && Number.isFinite(a.amount));
const tell = (b, message) => Notification.create({ recipient: b.studentId, title: `Mess bill ${b.month}`, message });

router.get('/', async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { studentId: req.user._id };
  res.json(await Bill.find(filter).populate('studentId', 'name room').sort({ month: -1 }));
});

router.post('/generate', authorize('admin'), async (req, res) => {
  const { month, studentId, dueDate } = req.body;
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return res.status(400).json({ message: 'Choose a month' });

  let count = 0;
  const students = await User.find({ role: 'student', approved: true, ...(studentId ? { _id: studentId } : {}) });
  for (const student of students) {
    const old = await Bill.findOne({ studentId: student._id, month });
    if (old?.status === 'paid') continue;

    const bookings = await Booking.find({ studentId: student._id, status: 'booked', date: { $regex: `^${month}` } }).populate('mealId', 'price');
    const leaves = await Leave.find({ studentId: student._id, status: 'approved' });
    let gross = 0, rebate = 0;
    for (const b of bookings) {
      const price = b.price ?? b.mealId?.price ?? 0;
      gross += price;
      if (leaves.some(l => b.date >= day(l.startDate) && b.date <= day(l.endDate))) rebate += price;
    }

    const bill = old || new Bill({ studentId: student._id, month });
    bill.adjustments = old ? old.adjustments : (student.monthlyFee > 0 ? [{ label: 'Hostel fee', amount: student.monthlyFee }] : []);
    Object.assign(bill, { meals: bookings.length, gross, rebate, dueDate: dueDate || bill.dueDate });
    bill.total = totalOf(bill);
    await bill.save();
    if (!old) await tell(bill, `A new bill of ₹${bill.total} is ready.`);
    count++;
  }
  res.json({ message: `${count} bills generated` });
});

router.patch('/:id', authorize('admin'), async (req, res) => {
  const bill = await Bill.findById(req.params.id);
  if (!bill) return res.status(404).json({ message: 'Bill not found' });
  if (bill.status === 'paid') return res.status(400).json({ message: 'Paid bills cannot be edited' });

  const { adjustments, dueDate, note } = req.body;
  if (adjustments) bill.adjustments = clean(adjustments);
  if (dueDate !== undefined) bill.dueDate = dueDate || undefined;
  if (note !== undefined) bill.note = String(note).slice(0, 200);
  bill.total = totalOf(bill);
  await bill.save();
  await tell(bill, `Your bill was updated. Amount due: ₹${bill.total}.`);
  res.json(bill);
});

router.delete('/:id', authorize('admin'), async (req, res) => {
  const bill = await Bill.findOneAndDelete({ _id: req.params.id, status: 'unpaid' });
  bill ? res.json({ ok: true }) : res.status(400).json({ message: 'Only unpaid bills can be deleted' });
});

router.patch('/:id/paid', authorize('admin'), async (req, res) => {
  const { method = 'Cash', reference } = req.body;
  const bill = await Bill.findOneAndUpdate(
    { _id: req.params.id, status: 'unpaid' },
    { status: 'paid', paidAt: new Date(), method: String(method).slice(0, 30), reference: reference ? String(reference).slice(0, 60) : undefined },
    { new: true });
  bill ? res.json(bill) : res.status(400).json({ message: 'Bill not found or already paid' });
});

router.post('/:id/pay', authorize('student'), async (req, res) => {
  if (process.env.DEMO_PAYMENTS !== 'true') return res.status(403).json({ message: 'Demo payments are turned off' });
  const { method } = req.body;
  if (!['UPI', 'Card', 'Net banking'].includes(method)) return res.status(400).json({ message: 'Choose a payment method' });
  const bill = await Bill.findOneAndUpdate(
    { _id: req.params.id, studentId: req.user._id, status: 'unpaid' },
    { status: 'paid', paidAt: new Date(), method, txnId: `DEMO-${Date.now()}` }, { new: true });
  bill ? res.json(bill) : res.status(400).json({ message: 'Bill not found or already paid' });
});

export default router;