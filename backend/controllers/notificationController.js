
import Notification from '../models/Notification.js';
import Interview from '../models/Interview.js';
import asyncHandler from '../utils/asyncHandler.js';
import { createTestReminder } from '../services/reminderService.js';

// Get all notifications
export const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({
    user: req.user.userId,
    isSent: true,
  })
    .populate('interview', 'company role interviewDate interviewTime')
    .sort({ createdAt: -1 });

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  res.status(200).json({
    success: true,
    count: notifications.length,
    unreadCount,
    notifications,
  });
});

// Mark notification as read
export const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    {
      _id: req.params.id,
      user: req.user.userId,
    },
    { isRead: true },
    { new: true }
  );

  if (!notification) {
    return res.status(404).json({
      success: false,
      message: 'Notification not found',
    });
  }

  res.status(200).json({
    success: true,
    message: 'Notification marked as read',
    notification,
  });
});

// Mark all notifications as read
export const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    {
      user: req.user.userId,
      isSent: true,
      isRead: false,
    },
    { isRead: true }
  );

  res.status(200).json({
    success: true,
    message: 'All notifications marked as read',
  });
});

// Delete notification
export const deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndDelete({
    _id: req.params.id,
    user: req.user.userId,
  });

  if (!notification) {
    return res.status(404).json({
      success: false,
      message: 'Notification not found',
    });
  }

  res.status(200).json({
    success: true,
    message: 'Notification deleted successfully',
  });
});

// Create 1-Minute Test Notification
export const createTestNotification = asyncHandler(async (req, res) => {
  const interview = await Interview.findOne({
    _id: req.params.interviewId,
    user: req.user.userId,
    status: 'Scheduled',
  });

  if (!interview) {
    return res.status(404).json({
      success: false,
      message: 'Scheduled interview not found',
    });
  }

  const notification = await createTestReminder(interview);

  res.status(201).json({
    success: true,
    message: 'Test reminder scheduled for one minute.',
    notification,
  });
});
