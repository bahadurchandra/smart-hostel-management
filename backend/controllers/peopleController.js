import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import User from '../models/User.js';
import Room from '../models/Room.js';
import Booking from '../models/Booking.js';
import Bill from '../models/Bill.js';
import Attendance from '../models/Attendance.js';
import { istDate } from '../utils/date.js';

const temp = () => crypto.randomBytes(8).toString('base64').replace(/[+/=]/g, 'x').slice(0, 9);
const okMail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const text = v => String(v ?? '').trim();

const roomError = async (number, exceptId) => {
  if (!number) return null;
  const room = await Room.findOne({ number });
  if (!room) return `Room ${number} does not exist. Create it in Rooms first.`;
  const taken = await User.countDocuments({ role: 'student', approved: true, room: number, _id: { $ne: exceptId } });
  return taken >= room.capacity ? `Room ${number} is full` : null;
};

const build = async (b, role = 'student') => {
  const email = text(b.email);
  if (!text(b.name)) return { error: 'Name is required' };
  if (!okMail.test(email)) return { error: 'A valid email is required' };
  if (await User.exists({ email })) return { error: 'Email already exists' };
  const room = role === 'student' ? text(b.room) : '';
  const error = await roomError(room);
  if (error) return { error };
  const password = text(b.password) || temp();
  if (password.length < 8) return { error: 'Password must be at least 8 characters' };

  const user = await User.create({
    name: text(b.name), email, role, approved: true, room: room || undefined,
    phone: text(b.phone) || undefined, guardianName: text(b.guardianName) || undefined,
    guardianPhone: text(b.guardianPhone) || undefined, monthlyFee: Math.max(0, Number(b.monthlyFee) || 0),
    passwordHash: await bcrypt.hash(password, 10),
  });
  return { user, password };
};

export const createUser = async (req, res) => {
  const role = ['student', 'staff'].includes(req.body.role) ? req.body.role : 'student';
  const r = await build(req.body, role);
  if (r.error) return res.status(400).json({ message: r.error });
  res.status(201).json({ user: { _id: r.user._id, name: r.user.name, email: r.user.email, role }, tempPassword: r.password });
};

export const bulkCreate = async (req, res) => {
  const rows = Array.isArray(req.body.students) ? req.body.students.slice(0, 300) : [];
  const results = [];
  for (const row of rows) {
    const r = await build(row);
    results.push(r.error ? { name: row.name, email: row.email, error: r.error } : { name: r.user.name, email: r.user.email, password: r.password });
  }
  res.json(results);
};

export const editUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  const b = req.body;

  if (b.email !== undefined && text(b.email) !== user.email) {
    if (!okMail.test(text(b.email))) return res.status(400).json({ message: 'A valid email is required' });
    if (await User.exists({ email: text(b.email) })) return res.status(400).json({ message: 'Email already exists' });
    user.email = text(b.email);
  }
  if (b.room !== undefined && user.role === 'student' && text(b.room) !== (user.room || '')) {
    const error = user.approved ? await roomError(text(b.room), user._id) : null;
    if (error) return res.status(400).json({ message: error });
    user.room = text(b.room) || undefined;
  }
  if (text(b.name)) user.name = text(b.name);
  for (const k of ['phone', 'guardianName', 'guardianPhone']) if (b[k] !== undefined) user[k] = text(b[k]);
  if (b.monthlyFee !== undefined) user.monthlyFee = Math.max(0, Number(b.monthlyFee) || 0);
  await user.save();
  res.json({ message: 'User updated', user: { ...user.toObject(), passwordHash: undefined } });
};

export const resetPassword = async (req, res) => {
  const password = text(req.body.password) || temp();
  if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });
  const user = await User.findByIdAndUpdate(req.params.id, { passwordHash: await bcrypt.hash(password, 10) });
  user ? res.json({ tempPassword: password }) : res.status(404).json({ message: 'User not found' });
};

export const archiveUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (String(user._id) === String(req.user._id)) return res.status(400).json({ message: 'You cannot archive yourself' });
  Object.assign(user, { isActive: false, approved: false, archivedAt: new Date(), archiveReason: text(req.body.reason).slice(0, 120), lastRoom: user.room });
  user.room = undefined;
  await user.save();
  await Booking.deleteMany({ studentId: user._id, date: { $gte: istDate() }, usedAt: null });
  res.json({ ok: true });
};

export const restoreUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  const room = req.body.room !== undefined ? text(req.body.room) : user.lastRoom;
  if (user.role === 'student') {
    const error = await roomError(room, user._id);
    if (error) return res.status(400).json({ message: `${error}. Pick another room in Edit, then restore.` });
  }
  Object.assign(user, { isActive: true, approved: true, archivedAt: undefined, archiveReason: undefined, room: room || undefined });
  await user.save();
  res.json({ ok: true });
};

export const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (user.isActive !== false) return res.status(400).json({ message: 'Archive the user first' });
  if (await Bill.exists({ studentId: user._id }) || await Attendance.exists({ studentId: user._id })) {
    return res.status(400).json({ message: 'This user has bills or attendance records. Keep them archived to preserve history.' });
  }
  await Booking.deleteMany({ studentId: user._id });
  await user.deleteOne();
  res.json({ ok: true });
};