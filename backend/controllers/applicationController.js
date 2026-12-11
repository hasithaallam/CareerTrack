
import Application from '../models/Application.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';

// CREATE APPLICATION
export const createApplication = asyncHandler(async (req, res) => {
  const application = await Application.create({
    ...req.body,
    user: req.user.userId,
  });

  res.status(201).json({
    success: true,
    data: application,
  });
});

// GET ALL APPLICATIONS
export const getApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({
    user: req.user.userId,
  }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: applications.length,
    data: applications,
  });
});

// GET SINGLE APPLICATION
export const getApplication = asyncHandler(async (req, res, next) => {
  const application = await Application.findOne({
    _id: req.params.id,
    user: req.user.userId,
  });

  if (!application) {
    return next(new AppError('Application not found', 404));
  }

  res.status(200).json({
    success: true,
    data: application,
  });
});

// UPDATE APPLICATION
export const updateApplication = asyncHandler(async (req, res, next) => {
  const application = await Application.findOneAndUpdate(
    {
      _id: req.params.id,
      user: req.user.userId,
    },
    req.body,
    {
      new: true,
      runValidators: true,
    }
  );

  if (!application) {
    return next(new AppError('Application not found', 404));
  }

  res.status(200).json({
    success: true,
    data: application,
  });
});

// DELETE APPLICATION
export const deleteApplication = asyncHandler(async (req, res, next) => {
  const application = await Application.findOneAndDelete({
    _id: req.params.id,
    user: req.user.userId,
  });

  if (!application) {
    return next(new AppError('Application not found', 404));
  }

  res.status(200).json({
    success: true,
    message: 'Application deleted successfully',
  });
});
