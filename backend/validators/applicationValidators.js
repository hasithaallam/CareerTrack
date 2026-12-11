
import { body } from 'express-validator';

const validStatuses = [
  'Applied',
  'Interview',
  'Assessment',
  'Offer',
  'Rejected',
  'Withdrawn',
];

const validJobTypes = [
  'Full-time',
  'Part-time',
  'Internship',
  'Contract',
  'Remote',
];

export const createApplicationValidator = [
  body('company')
    .trim()
    .notEmpty()
    .withMessage('Company name is required'),

  body('role')
    .trim()
    .notEmpty()
    .withMessage('Job role is required'),

  body('status')
    .optional()
    .isIn(validStatuses)
    .withMessage('Invalid application status'),

  body('jobType')
    .optional()
    .isIn(validJobTypes)
    .withMessage('Invalid job type'),

  body('salary')
    .optional({ nullable: true })
    .isFloat({ min: 0 })
    .withMessage('Salary must be a non-negative number'),

  body('jobUrl')
    .optional({ nullable: true })
    .isURL()
    .withMessage('Please provide a valid job URL'),
];

export const updateApplicationValidator = [
  body('company')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Company name cannot be empty'),

  body('role')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Job role cannot be empty'),

  body('status')
    .optional()
    .isIn(validStatuses)
    .withMessage('Invalid application status'),

  body('jobType')
    .optional()
    .isIn(validJobTypes)
    .withMessage('Invalid job type'),

  body('salary')
    .optional({ nullable: true })
    .isFloat({ min: 0 })
    .withMessage('Salary must be a non-negative number'),

  body('jobUrl')
    .optional({ nullable: true })
    .isURL()
    .withMessage('Please provide a valid job URL'),
];
