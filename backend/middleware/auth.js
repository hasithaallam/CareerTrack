
import jwt from 'jsonwebtoken';
import config from '../config/env.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

const protect = asyncHandler(async (req, res, next) => {
  // Read JWT from HTTP-only cookie
  const token = req.cookies?.token;

  if (!token) {
    throw new AppError(
      'Not authorized to access this route',
      401
    );
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret);

    req.user = decoded;

    next();
  } catch (error) {
    throw new AppError(
      'Not authorized to access this route',
      401
    );
  }
});

export { protect };
