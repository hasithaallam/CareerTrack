
import mongoose from 'mongoose';
import Interview from '../models/Interview.js';
import Application from '../models/Application.js';
import Notification from '../models/Notification.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';
import { createInterviewReminders } from '../services/reminderService.js';

// Convert new interview mode to existing calendar type
const getInterviewType = (mode) => {
  if (mode === 'in-person') return 'Offline';
  return 'Online';
};

// Convert scheduledAt to existing calendar date/time fields
const getLegacyDateTime = (scheduledAt) => {
  const date = new Date(scheduledAt);

  const time = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);

  return {
    interviewDate: date,
    interviewTime: time,
  };
};

// Validate and find application ownership
const validateApplication = async (applicationId, userId) => {
  if (!applicationId) return null;

  if (!mongoose.isValidObjectId(applicationId)) {
    throw new AppError('Invalid application ID', 400);
  }

  const application = await Application.findOne({
    _id: applicationId,
    user: userId,
  });

  if (!application) {
    throw new AppError('Application not found', 404);
  }

  return application;
};

// Create Interview
export const createInterview = asyncHandler(async (req, res) => {
  const {
    application,
    applicationId,
    company,
    role,
    scheduledAt,
    duration,
    mode,
    locationOrLink,
    interviewDate,
    interviewTime,
    interviewType,
    meetingLink,
    location,
    round,
    status,
    notes,
  } = req.body;

  const selectedApplicationId = applicationId || application || null;

  const existingApplication = await validateApplication(
    selectedApplicationId,
    req.user.userId
  );

  let legacyFields = {
    interviewDate,
    interviewTime,
    interviewType,
  };

  if (scheduledAt) {
    legacyFields = {
      ...getLegacyDateTime(scheduledAt),
      interviewType: getInterviewType(mode),
    };
  }

  const interview = await Interview.create({
    user: req.user.userId,
    userId: req.user.userId,

    application: existingApplication?._id || null,
    applicationId: existingApplication?._id || null,

    company: company || existingApplication?.company,
    role: role || existingApplication?.role,

    scheduledAt: scheduledAt || null,
    duration: duration || 60,
    mode: mode || (
      interviewType === 'Offline' ? 'in-person' : 'online'
    ),

    locationOrLink:
      locationOrLink ||
      meetingLink ||
      location ||
      '',

    ...legacyFields,

    meetingLink: meetingLink || (
      mode === 'online' ? locationOrLink : ''
    ),
    location: location || (
      mode === 'in-person' ? locationOrLink : ''
    ),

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
  }).sort({
    scheduledAt: 1,
    interviewDate: 1,
  });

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
    throw new AppError('Interview not found', 404);
  }

  res.status(200).json({
    success: true,
    interview,
  });
});

// Update Interview
export const updateInterview = asyncHandler(async (req, res) => {
  const allowedFields = [
    'company',
    'role',
    'application',
    'applicationId',
    'scheduledAt',
    'duration',
    'mode',
    'locationOrLink',
    'interviewDate',
    'interviewTime',
    'interviewType',
    'meetingLink',
    'location',
    'round',
    'status',
    'notes',
  ];

  const updateData = {};

  allowedFields.forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      updateData[field] = req.body[field];
    }
  });

  const selectedApplicationId =
    updateData.applicationId ?? updateData.application;

  if (selectedApplicationId !== undefined) {
    const application = await validateApplication(
      selectedApplicationId,
      req.user.userId
    );

    updateData.application = application?._id || null;
    updateData.applicationId = application?._id || null;
  }

  if (updateData.scheduledAt) {
    const legacyFields = getLegacyDateTime(updateData.scheduledAt);

    updateData.interviewDate = legacyFields.interviewDate;
    updateData.interviewTime = legacyFields.interviewTime;

    if (updateData.mode) {
      updateData.interviewType = getInterviewType(updateData.mode);
    }
  }

  if (updateData.mode) {
    updateData.interviewType = getInterviewType(updateData.mode);
  }

  if (updateData.locationOrLink !== undefined) {
    if (updateData.mode === 'in-person') {
      updateData.location = updateData.locationOrLink;
    } else {
      updateData.meetingLink = updateData.locationOrLink;
    }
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
    throw new AppError('Interview not found', 404);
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
    throw new AppError('Interview not found', 404);
  }

  await Notification.deleteMany({
    interview: interview._id,
  });

  res.status(200).json({
    success: true,
    message: 'Interview deleted successfully',
  });
});
