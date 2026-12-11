
import express from 'express';

import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  createTestNotification,
} from '../controllers/notificationController.js';

import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

// Get all notifications
router.get('/', getNotifications);

// Create 1-minute test reminder
router.post('/test/:interviewId', createTestNotification);

// Mark all notifications as read
router.patch('/read-all', markAllAsRead);

// Mark single notification as read
router.patch('/:id/read', markAsRead);

// Delete notification
router.delete('/:id', deleteNotification);

export default router;
