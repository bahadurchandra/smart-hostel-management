import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) return res.status(401).json({ message: 'Not authorized, no token' });
  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(id).select('-passwordHash');
  } catch {
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
  if (!req.user || req.user.isActive === false || (req.user.role === 'student' && !req.user.approved)) {
    return res.status(401).json({ message: 'Account not active' });
  }
  next();
};

// Middleware to check roles (e.g., only admin)
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: `User role ${req.user.role} is not authorized to access this route` 
      });
    }
    next();
  };
};