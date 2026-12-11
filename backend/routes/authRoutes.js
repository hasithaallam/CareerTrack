
import express from 'express';

import {
  register,
  login,
  logout,
  getMe,
} from '../controllers/authController.js';

import {
  registerValidator,
  loginValidator,
} from '../validators/authValidators.js';

import validate from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', registerValidator, validate, register);
router.post('/login', loginValidator, validate, login);
router.post('/logout', logout);

// Protected route
router.get('/me', protect, getMe);

export default router;

