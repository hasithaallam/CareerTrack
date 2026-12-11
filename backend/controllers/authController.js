
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';
import { generateToken } from '../utils/jwt.js';

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
};

// REGISTER
export const register = asyncHandler(async (req, res, next) => {
  const { name, email, password } = req.body;

  const userExists = await User.findOne({ email });

  if (userExists) {
    return next(new AppError('User already exists', 400));
  }

  const user = await User.create({ name, email, password });

  const token = generateToken(user._id);

  res.cookie('token', token, cookieOptions);

  res.status(201).json({
    success: true,
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
    },
  });
});

// LOGIN
export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    return next(new AppError('Invalid email or password', 401));
  }

  const isMatch = await user.comparePassword(password);

  if (!isMatch) {
    return next(new AppError('Invalid email or password', 401));
  }

  const token = generateToken(user._id);

  res.cookie('token', token, cookieOptions);

  res.status(200).json({
    success: true,
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
    },
  });
});

// LOGOUT
export const logout = asyncHandler(async (req, res) => {
  res.clearCookie('token', cookieOptions);

  res.status(200).json({
    success: true,
    message: 'User logged out successfully',
  });
});

// GET LOGGED-IN USER
export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.userId);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.status(200).json({
    success: true,
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
    },
  });
});

// UPDATE PROFILE
export const updateProfile = asyncHandler(async (req, res, next) => {
  const { name, email } = req.body;

  if (name === undefined && email === undefined) {
    return next(new AppError('Please provide name or email to update', 400));
  }

  const user = await User.findById(req.user.userId);

  if (!user) {
    return next(new AppError('User not found', 404));
  }

  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) {
      return next(new AppError('Please provide a valid name', 400));
    }

    user.name = name.trim();
  }

  if (email !== undefined) {
    if (typeof email !== 'string' || !email.trim()) {
      return next(new AppError('Please provide a valid email', 400));
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: user._id },
    });

    if (existingUser) {
      return next(new AppError('Email is already in use', 400));
    }

    user.email = normalizedEmail;
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
    },
  });
});
