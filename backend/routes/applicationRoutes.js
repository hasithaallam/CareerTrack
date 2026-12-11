
import express from 'express';

import {
  createApplication,
  getApplications,
  getApplication,
  updateApplication,
  deleteApplication,
} from '../controllers/applicationController.js';

import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';

import {
  createApplicationValidator,
  updateApplicationValidator,
} from '../validators/applicationValidators.js';

const router = express.Router();

// All application routes require authentication
router.use(protect);

// Create and get all applications
router.route('/')
  .post(createApplicationValidator, validate, createApplication)
  .get(getApplications);

// Get, update and delete a single application
router.route('/:id')
  .get(getApplication)
  .put(updateApplicationValidator, validate, updateApplication)
  .delete(deleteApplication);

export default router;

