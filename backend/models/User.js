import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['student', 'staff', 'admin'], required: true },
  room: { type: String },
  phone: { type: String }, // New Field
  guardianName: { type: String }, 
  guardianPhone: { type: String },
monthlyFee: { type: Number, default: 0 },
archivedAt: { type: Date },
archiveReason: { type: String },
lastRoom: { type: String },
  approved: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  vegOnly: { type: Boolean, default: false },
  // For Geo-fencing later
  location: {
     lat: Number,
     lng: Number
  }
}, { timestamps: true });

export default mongoose.model('User', userSchema);