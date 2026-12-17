import express from 'express';
import Notification from '../models/Notification.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);
const mine = u => ({ $or: [{ recipient: u._id }, { recipientRole: u.role, recipient: null }] });

router.get('/', async (req, res) => {
  const list = await Notification.find(mine(req.user)).sort({ createdAt: -1 }).limit(20).lean();
  res.json(list.map(n => ({ ...n, read: !!n.readBy?.some(id => id.equals(req.user._id)) })));
});
router.patch('/read-all', async (req, res) => {
  await Notification.updateMany(mine(req.user), { $addToSet: { readBy: req.user._id } });
  res.json({ ok: true });
});
export default router;