import express from 'express';
import { 
  getDashboardStats, 
  addStudent, 
  updateUser, 
  revokeUserAccess, 
  getGeoSettings, 
  updateGeoSettings 
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';
import { createUser, bulkCreate, editUser, resetPassword, archiveUser, restoreUser, deleteUser } from '../controllers/peopleController.js';


const router = express.Router();

// Protect all routes (Admin only)
router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getDashboardStats);
router.post('/add-student', addStudent);

// User Management Routes
router.post('/users', createUser);
router.post('/users/bulk', bulkCreate);
router.put('/users/:id', editUser);
router.patch('/users/:id/password', resetPassword);
router.patch('/users/:id/archive', archiveUser);
router.patch('/users/:id/restore', restoreUser);
router.delete('/users/:id', deleteUser);
router.patch('/users/:id/revoke', revokeUserAccess);

// Geo Settings
router.get('/settings/geo', getGeoSettings);
router.post('/settings/geo', updateGeoSettings);

export default router;