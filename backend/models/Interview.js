

import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema(
  {
    // User ownership
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Linked job application
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      default: null,
    },
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      default: null,
    },

    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    role: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
    },

    // New scheduling field
    scheduledAt: {
      type: Date,
      default: null,
    },

    duration: {
      type: Number,
      min: [1, 'Duration must be positive'],
      default: 60,
    },

    // New interview mode
    mode: {
      type: String,
      enum: ['online', 'in-person', 'phone'],
      default: 'online',
    },

    locationOrLink: {
      type: String,
      trim: true,
      default: '',
    },

    // Existing scheduling fields (backward compatibility)
    interviewDate: {
      type: Date,
      required: [true, 'Interview date is required'],
    },
    interviewTime: {
      type: String,
      required: [true, 'Interview time is required'],
    },
    interviewType: {
      type: String,
      enum: ['Online', 'Offline'],
      required: true,
    },
    meetingLink: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      default: '',
    },

    round: {
      type: String,
      trim: true,
      default: 'Technical',
    },

    status: {
      type: String,
      enum: [
        'Scheduled',
        'Completed',
        'Cancelled',
        'Rescheduled',
      ],
      default: 'Scheduled',
    },

    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const Interview = mongoose.model('Interview', interviewSchema);

export default Interview;
