import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  month: { type: String, required: true },
  meals: Number,
  gross: Number,
  rebate: Number,
  total: Number,
  status: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid' },
  paidAt: Date,
  method: String,
  adjustments: [{ label: String, amount: Number }],
dueDate: Date,
note: String,
reference: String,
txnId: String,
}, { timestamps: true });
schema.index({ studentId: 1, month: 1 }, { unique: true });

export default mongoose.model('Bill', schema);