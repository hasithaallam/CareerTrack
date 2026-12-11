
import mongoose from 'mongoose';
import Interview from '../models/Interview.js';
import Application from '../models/Application.js';
import Notification from '../models/Notification.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';
import { createInterviewReminders } from '../services/reminderService.js';

// Create Interview
export const createInterview = asyncHandler(async (req, res) => {
  const {
    application,
    company,
    role,
    interviewDate,
    interviewTime,
    interviewType,
    meetingLink,
    location,
    round,
    status,
    notes,
  } = req.body;

  let applicationId = null;

  if (application) {
    if (!mongoose.isValidObjectId(application)) {
      throw new AppError('Invalid application ID', 400);
    }

    const existingApplication = await Application.findOne({
      _id: application,
      user: req.user.userId,
    });

    if (!existingApplication) {
      throw new AppError('Application not found', 404);
    }

    applicationId = existingApplication._id;
  }

  const interview = await Interview.create({
    user: req.user.userId,
    application: applicationId,
    company,
    role,
    interviewDate,
    interviewTime,
    interviewType,
    meetingLink,
    location,
    round,
    status,
    notes,
  });

  if (interview.status === 'Scheduled') {
    await createInterviewReminders(interview);
  }

  res.status(201).json({
    success: true,
    message: 'Interview created successfully',
    interview,
  });
});

// Get All Interviews
export const getInterviews = asyncHandler(async (req, res) => {
  const interviews = await Interview.find({
    user: req.user.userId,
  }).sort({ interviewDate: 1 });

  res.status(200).json({
    success: true,
    count: interviews.length,
    interviews,
  });
});

// Get Single Interview
export const getInterviewById = asyncHandler(async (req, res) => {
  const interview = await Interview.findOne({
    _id: req.params.id,
    user: req.user.userId,
  });

  if (!interview) {
    return res.status(404).json({
      success: false,
      message: 'Interview not found',
    });
  }

  res.status(200).json({
    success: true,
    interview,
  });
});

// Update Interview
export const updateInterview = asyncHandler(async (req, res) => {
  const updateData = { ...req.body };

  if (updateData.application) {
    if (!mongoose.isValidObjectId(updateData.application)) {
      throw new AppError('Invalid application ID', 400);
    }

    const existingApplication = await Application.findOne({
      _id: updateData.application,
      user: req.user.userId,
    });

    if (!existingApplication) {
      throw new AppError('Application not found', 404);
    }

    updateData.application = existingApplication._id;
  }

  const interview = await Interview.findOneAndUpdate(
    {
      _id: req.params.id,
      user: req.user.userId,
    },
    updateData,
    {
      new: true,
      runValidators: true,
    }
  );

  if (!interview) {
    return res.status(404).json({
      success: false,
      message: 'Interview not found',
    });
  }

  if (interview.status === 'Scheduled') {
    await createInterviewReminders(interview);
  } else {
    await Notification.deleteMany({
      interview: interview._id,
    });
  }

  res.status(200).json({
    success: true,
    message: 'Interview updated successfully',
    interview,
  });
});

// Delete Interview
export const deleteInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findOneAndDelete({
    _id: req.params.id,
    user: req.user.userId,
  });

  if (!interview) {
    return res.status(404).json({
      success: false,
      message: 'Interview not found',
    });
  }

  await Notification.deleteMany({
    interview: interview._id,
  });

  res.status(200).json({
    success: true,
    message: 'Interview deleted successfully',
  });
});
