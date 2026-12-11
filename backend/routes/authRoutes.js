
import express from 'express';

import {
  register,
  login,
  logout,
  getMe,
  updateProfile,
} from '../controllers/authController.js';

import {
  registerValidator,
  loginValidator,
} from '../validators/authValidators.js';

import validate from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Registration
router.post('/register', registerValidator, validate, register);

// Login
router.post('/login', loginValidator, validate, login);

// Logout
router.post('/logout', logout);

// Protected routes
router.get('/me', protect, getMe);

// Update logged-in user's profile
router.put('/me', protect, updateProfile);

export default router;
