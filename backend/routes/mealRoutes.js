import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { getCounts } from '../controllers/mealController.js';

import { addMeal, getMeals, getTemplate, updateTemplate, applyTemplate, getDiet, setDiet ,updateMeal,deleteMeal } from '../controllers/mealController.js';
import { getRequirements, cookMeal } from '../controllers/kitchenController.js';

const router = express.Router();

// Public (Authenticated) can view, only Staff/Admin can add
router.get('/', protect, getMeals);
router.post('/', protect, authorize('staff', 'admin'), addMeal);


router.get('/template', protect, authorize('staff', 'admin'), getTemplate);
router.post('/template', protect, authorize('staff', 'admin'), updateTemplate);
router.post('/template/apply', protect, authorize('staff', 'admin'), applyTemplate);
router.get('/diet', protect, getDiet);
router.patch('/diet', protect, authorize('student'), setDiet);
router.get('/:id/requirements', protect, authorize('staff', 'admin'), getRequirements);
router.post('/:id/cook', protect, authorize('staff', 'admin'), cookMeal);
router.put('/:id', protect, authorize('staff', 'admin'), updateMeal);
router.delete('/:id', protect, authorize('staff', 'admin'), deleteMeal);
router.get('/counts', protect, getCounts);

export default router;