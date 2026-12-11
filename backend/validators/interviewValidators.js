


import { body } from 'express-validator';

const validModes = ['online', 'in-person', 'phone'];
const validTypes = ['Online', 'Offline'];

const validStatuses = [
  'Scheduled',
  'Completed',
  'Cancelled',
  'Rescheduled',
];

const validateFutureDate = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime()) || date <= new Date()) {
    throw new Error('Interview date must be in the future');
  }

  return true;
};

// Convert 12-hour or 24-hour time to HH:mm
function convertTo24Hour(value = '') {
  const input = value.trim();

  // Already in 24-hour format, e.g. 14:30
  if (/^([01]\d|2[0-3]):[0-5]\d$/.test(input)) {
    return input;
  }

  const match = input.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);

  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3].toUpperCase();

  if (hours < 1 || hours > 12 || minutes > 59) {
    return null;
  }

  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

// Validate legacy calendar date + time.
// Frontend sends interviewDate as an ISO date string.
function validateLegacyInterviewDate(value) {
  const { interviewDate, interviewTime } = value;

  if (!interviewDate || !interviewTime) {
    throw new Error('Interview date and time are required');
  }

  const parsedDate = new Date(interviewDate);

  if (Number.isNaN(parsedDate.getTime())) {
    throw new Error('Invalid interview date');
  }

  // Recover the selected date in India timezone.
  const datePart = parsedDate.toLocaleDateString('en-CA', {
    timeZone: 'Asia/Kolkata',
  });

  const timePart = convertTo24Hour(interviewTime);

  if (!timePart) {
    throw new Error('Invalid interview time');
  }

  const interviewDateTime = new Date(
    `${datePart}T${timePart}:00+05:30`
  );

  if (
    Number.isNaN(interviewDateTime.getTime()) ||
    interviewDateTime <= new Date()
  ) {
    throw new Error('Interview date and time must be in the future');
  }

  return true;
}

// CREATE INTERVIEW
export const createInterviewValidator = [
  body('company')
    .trim()
    .notEmpty()
    .withMessage('Company name is required'),

  body('role')
    .trim()
    .notEmpty()
    .withMessage('Job role is required'),

  // Supports new Task 9 and existing calendar formats.
  body().custom((value) => {
    if (value.scheduledAt) {
      validateFutureDate(value.scheduledAt);
    } else {
      validateLegacyInterviewDate(value);
    }

    return true;
  }),

  body('duration')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Duration must be a positive number'),

  body('mode')
    .optional()
    .isIn(validModes)
    .withMessage('Invalid interview mode'),

  body('interviewType')
    .optional()
    .isIn(validTypes)
    .withMessage('Invalid interview type'),

  body('round')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Interview round cannot be empty'),

  body('status')
    .optional()
    .isIn(validStatuses)
    .withMessage('Invalid interview status'),

  body('applicationId')
    .optional({ nullable: true })
    .isMongoId()
    .withMessage('Invalid application ID'),

  body('application')
    .optional({ nullable: true })
    .isMongoId()
    .withMessage('Invalid application ID'),
];

// UPDATE INTERVIEW
export const updateInterviewValidator = [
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

  body('scheduledAt')
    .optional()
    .isISO8601()
    .withMessage('Valid interview date and time are required')
    .custom(validateFutureDate),

  // Validate legacy date format only.
  // Do not compare date-only midnight with current time.
  body('interviewDate')
    .optional()
    .isISO8601()
    .withMessage('Valid interview date is required'),

  body('interviewTime')
    .optional()
    .custom((value) => {
      if (!convertTo24Hour(value)) {
        throw new Error('Valid interview time is required');
      }
      return true;
    }),

  body('duration')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Duration must be a positive number'),

  body('mode')
    .optional()
    .isIn(validModes)
    .withMessage('Invalid interview mode'),

  body('interviewType')
    .optional()
    .isIn(validTypes)
    .withMessage('Invalid interview type'),

  body('round')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Interview round cannot be empty'),

  body('status')
    .optional()
    .isIn(validStatuses)
    .withMessage('Invalid interview status'),

  body('applicationId')
    .optional({ nullable: true })
    .isMongoId()
    .withMessage('Invalid application ID'),

  body('application')
    .optional({ nullable: true })
    .isMongoId()
    .withMessage('Invalid application ID'),
];
