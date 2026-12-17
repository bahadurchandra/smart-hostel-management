import mongoose from 'mongoose';
const { ObjectId } = mongoose.Schema.Types;

export default mongoose.model('Notification', new mongoose.Schema({
  recipient: { type: ObjectId, ref: 'User' },
  recipientRole: { type: String, enum: ['admin', 'staff', 'student'] },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['info', 'warning', 'alert'], default: 'info' },
  readBy: [{ type: ObjectId, ref: 'User' }],
}, { timestamps: true }));