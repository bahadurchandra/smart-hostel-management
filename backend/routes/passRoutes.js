import express from 'express';
import jwt from 'jsonwebtoken';
import Booking from '../models/Booking.js';
import Leave from '../models/Leave.js';
import User from '../models/User.js';
import { protect, authorize } from '../middleware/auth.js';
import { istDate } from '../utils/date.js';

const router = express.Router();
router.use(protect);

// separate secret, so a pass can never be used as a login token
const secret = () => `${process.env.JWT_SECRET}:pass`;
const sign = data => jwt.sign(data, secret(), { expiresIn: '5m' });
const currentMeal = () => {
  const hour = Number(new Date().toLocaleString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', hourCycle: 'h23' }));
  return hour < 11 ? 'breakfast' : hour < 16 ? 'lunch' : 'dinner';
};

router.get('/meal', (req, res) => res.json({ token: sign({ kind: 'meal', uid: req.user._id }) }));

router.get('/gate', async (req, res) => {
  const today = new Date(istDate());
  const leave = await Leave.findOne({
    studentId: req.user._id, status: 'approved', returnedAt: null, startDate: { $lte: today },
    $or: [{ endDate: { $gte: today } }, { leftAt: { $ne: null } }],
  });
  res.json({ token: leave ? sign({ kind: 'gate', uid: req.user._id, leave: leave._id }) : null });
});

router.post('/verify', authorize('staff', 'admin'), async (req, res) => {
  const fail = message => res.status(400).json({ message });
  let pass;
  try { pass = jwt.verify(req.body.token, secret()); }
  catch { return fail('Invalid or expired pass'); }

  const student = await User.findById(pass.uid);
  if (!student?.approved) return fail('Student is not active');
  const who = `${student.name}, Room ${student.room || 'N/A'}`;

  if (pass.kind === 'meal') {
    const type = currentMeal();
    const used = await Booking.findOneAndUpdate(
      { studentId: student._id, date: istDate(), type, status: 'booked', usedAt: null },
      { usedAt: new Date() });
    return used ? res.json({ message: `${type} served`, who }) : fail(`No unused ${type} booking for ${who}`);
  }

  const leave = await Leave.findById(pass.leave);
  if (!leave || leave.status !== 'approved' || leave.returnedAt) return fail('Gate pass is not valid');
  if (leave.leftAt && Date.now() - leave.leftAt < 60000) return fail('Exit was just recorded');
  const returning = Boolean(leave.leftAt);
  leave[returning ? 'returnedAt' : 'leftAt'] = new Date();
  await leave.save();
  res.json({ message: returning ? 'Return recorded' : 'Exit recorded', who });
});

export default router;