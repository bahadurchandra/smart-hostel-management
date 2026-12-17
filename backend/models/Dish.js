import mongoose from 'mongoose';

export default mongoose.model('Dish', new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  diet: { type: String, enum: ['veg', 'nonveg'], default: 'veg' },
  price: { type: Number, default: 0, min: 0 },
  recipe: [{
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'GroceryItem', required: true },
    qty: { type: Number, required: true, min: 0 }, // per serving
    unit: { type: String, required: true },
  }],
}, { timestamps: true }));