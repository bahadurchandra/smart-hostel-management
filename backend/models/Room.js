import mongoose from 'mongoose';

export default mongoose.model('Room', new mongoose.Schema({
  number: { type: String, required: true, unique: true, trim: true },
  capacity: { type: Number, required: true, min: 1 },
}));