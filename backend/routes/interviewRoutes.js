

import express from 'express';

import {
  createInterview,
  getInterviews,
  getInterviewById,
  updateInterview,
  deleteInterview,
} from '../controllers/interviewController.js';

import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';

import {
  createInterviewValidator,
  updateInterviewValidator,
} from '../validators/interviewValidators.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .post(createInterviewValidator, validate, createInterview)
  .get(getInterviews);

router.route('/:id')
  .get(getInterviewById)
  .put(updateInterviewValidator, validate, updateInterview)
  .delete(deleteInterview);

export default router;
