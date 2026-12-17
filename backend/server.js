import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/database.js';
import authRoutes from './routes/authRoutes.js'; // <-- Import routes
import userRoutes from './routes/userRoutes.js';
import mealRoutes from './routes/mealRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import attendanceRoutes from './routes/attendanceRoutes.js';
import groceryRoutes from './routes/groceryRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';
import noticeRoutes from './routes/noticeRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import issueRoutes from './routes/issueRoutes.js';
import visitorRoutes from './routes/visitorRoutes.js';
import leaveRoutes from './routes/leaveRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import passRoutes from './routes/passRoutes.js';
import roomRoutes from './routes/roomRoutes.js';
import billRoutes from './routes/billRoutes.js';
import dishRoutes from './routes/dishRoutes.js';
dotenv.config();
const app = express();
app.set('trust proxy', 1); 
connectDB();

app.use(cors({ origin: process.env.FRONTEND_URL || true }));
app.use(express.json({ limit: '1mb' }));
app.use(helmet());
app.use(['/api/auth/login', '/api/auth/register'], rateLimit({
  windowMs: 15 * 60 * 1000, limit: 20,
  message: { message: 'Too many attempts. Try again in 15 minutes.' },
}));

// Mount Routes

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/meals', mealRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/grocery', groceryRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/notifications', notificationRoutes);

app.use('/api/admin', adminRoutes);
app.use('/api/notices', noticeRoutes);
app.use('/api/issues', issueRoutes);

app.use('/api/passes', passRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/bills', billRoutes);
app.use('/api/dishes', dishRoutes);


app.use('/api/visitors', visitorRoutes);
app.use('/api/leaves', leaveRoutes);
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Smart Hostel API is running (ESM)' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});