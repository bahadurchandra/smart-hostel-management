import express from 'express';
import Room from '../models/Room.js';
import RoomRequest from '../models/RoomRequest.js';
import User from '../models/User.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

const move = async (studentId, number) => {
  const room = await Room.findOne({ number });
  if (!room) return 'Room not found';
  const taken = await User.countDocuments({ role: 'student', approved: true, room: number, _id: { $ne: studentId } });
  if (taken >= room.capacity) return 'Room is full';
  await User.updateOne({ _id: studentId, role: 'student' }, { room: number });
};

router.get('/', async (req, res) => {
  const rooms = await Room.find().sort({ number: 1 }).lean();
  const students = await User.find({ role: 'student', approved: true }).select('name room').lean();
  res.json(rooms.map(r => {
    const occupants = students.filter(s => s.room === r.number);
    return { ...r, count: occupants.length, occupants: req.user.role === 'admin' ? occupants : undefined };
  }));
});

router.post('/', authorize('admin'), async (req, res) => {
  try { res.status(201).json(await Room.create(req.body)); }
  catch { res.status(400).json({ message: 'Room already exists or details are invalid' }); }
});

router.put('/assign', authorize('admin'), async (req, res) => {
  const error = await move(req.body.studentId, req.body.number);
  error ? res.status(400).json({ message: error }) : res.json({ message: 'Assigned' });
});

router.get('/requests', async (req, res) => {
  const filter = req.user.role === 'admin' ? { status: 'pending' } : { studentId: req.user._id };
  res.json(await RoomRequest.find(filter).populate('studentId', 'name room').sort({ createdAt: -1 }));
});

router.post('/requests', authorize('student'), async (req, res) => {
  if (await RoomRequest.exists({ studentId: req.user._id, status: 'pending' })) {
    return res.status(400).json({ message: 'You already have a pending request' });
  }
  const { toRoom, reason } = req.body;
  res.status(201).json(await RoomRequest.create({ studentId: req.user._id, toRoom, reason }));
});

router.patch('/requests/:id', authorize('admin'), async (req, res) => {
  const request = await RoomRequest.findOne({ _id: req.params.id, status: 'pending' });
  if (!request) return res.status(404).json({ message: 'Request not found' });
  if (req.body.status === 'approved') {
    const error = await move(request.studentId, request.toRoom);
    if (error) return res.status(400).json({ message: error });
  }
  request.status = req.body.status;
  await request.save();
  res.json(request);
});

export default router;