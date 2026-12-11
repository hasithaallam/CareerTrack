
import Interview from '../models/Interview.js';
import Notification from '../models/Notification.js';
import asyncHandler from '../utils/asyncHandler.js';
import { createInterviewReminders } from '../services/reminderService.js';

// Create Interview
export const createInterview = asyncHandler(async (req, res) => {
  const {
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

  const interview = await Interview.create({
    user: req.user.userId,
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
  const interview = await Interview.findOneAndUpdate(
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
