import express from 'express';
import Dish from '../models/Dish.js';
import GroceryItem from '../models/GroceryItem.js';
import { protect, authorize } from '../middleware/auth.js';
import { family } from '../utils/units.js';

const router = express.Router();
router.use(protect, authorize('staff', 'admin'));

const check = async (recipe = []) => {
  for (const r of recipe) {
    const item = await GroceryItem.findById(r.item);
    if (!item) return 'An ingredient no longer exists';
    if (family(r.unit) !== family(item.unit)) return `${item.name} is stocked in ${item.unit}, so use a matching unit`;
  }
};
const pick = ({ name, diet, price, recipe }) => ({ name, diet, price, recipe });

router.get('/', async (req, res) => {
  res.json(await Dish.find().populate('recipe.item', 'name unit').sort({ name: 1 }));
});

router.post('/', async (req, res) => {
  const error = await check(req.body.recipe);
  if (error) return res.status(400).json({ message: error });
  try { res.status(201).json(await Dish.create(pick(req.body))); }
  catch { res.status(400).json({ message: 'Dish name already exists or details are invalid' }); }
});

router.put('/:id', async (req, res) => {
  const error = await check(req.body.recipe);
  if (error) return res.status(400).json({ message: error });
  try { res.json(await Dish.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true })); }
  catch { res.status(400).json({ message: 'Could not save dish' }); }
});

router.delete('/:id', async (req, res) => {
  await Dish.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

export default router;