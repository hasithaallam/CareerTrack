
import Application from '../models/Application.js';
import Interview from '../models/Interview.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';

// Escape special characters in search input
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Allowed application fields for updates
const allowedUpdateFields = [
  'company',
  'role',
  'location',
  'jobUrl',
  'jobType',
  'status',
  'salary',
  'appliedDate',
  'notes',
];

// CREATE APPLICATION
export const createApplication = asyncHandler(async (req, res) => {
  const application = await Application.create({
    ...req.body,
    user: req.user.userId,
  });

  res.status(201).json({
    success: true,
    data: application,
  });
});

// GET ALL APPLICATIONS WITH SEARCH, FILTER, SORT AND PAGINATION
export const getApplications = asyncHandler(async (req, res) => {
  const {
    search = '',
    status,
    sortBy = 'createdAt',
    order = 'desc',
    page = 1,
    limit = 10,
  } = req.query;

  const filter = {
    user: req.user.userId,
  };

  // Search by company, role or location
  if (search.trim()) {
    const searchRegex = new RegExp(escapeRegex(search.trim()), 'i');

    filter.$or = [
      { company: searchRegex },
      { role: searchRegex },
      { location: searchRegex },
    ];
  }

  // Filter by application status
  const validStatuses = [
    'Applied',
    'Interview',
    'Assessment',
    'Offer',
    'Rejected',
    'Withdrawn',
  ];

  if (status) {
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application status',
      });
    }

    filter.status = status;
  }

  // Allow only supported sorting fields
  const allowedSortFields = [
    'createdAt',
    'appliedDate',
    'company',
    'role',
    'status',
  ];

  const selectedSort = allowedSortFields.includes(sortBy)
    ? sortBy
    : 'createdAt';

  const sortOrder = order === 'asc' ? 1 : -1;

  // Pagination
  const currentPage = Math.max(1, parseInt(page, 10) || 1);
  const pageLimit = Math.min(
    100,
    Math.max(1, parseInt(limit, 10) || 10)
  );

  const skip = (currentPage - 1) * pageLimit;

  const [applications, totalApplications] = await Promise.all([
    Application.find(filter)
      .sort({ [selectedSort]: sortOrder })
      .skip(skip)
      .limit(pageLimit),

    Application.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    count: applications.length,
    totalApplications,
    pagination: {
      currentPage,
      totalPages: Math.ceil(totalApplications / pageLimit),
      pageLimit,
    },
    data: applications,
  });
});

// GET SINGLE APPLICATION
export const getApplication = asyncHandler(async (req, res, next) => {
  const application = await Application.findOne({
    _id: req.params.id,
    user: req.user.userId,
  });

  if (!application) {
    return next(new AppError('Application not found', 404));
  }

  res.status(200).json({
    success: true,
    data: application,
  });
});

// UPDATE APPLICATION
export const updateApplication = asyncHandler(async (req, res, next) => {
  const updateData = {};

  // Only allow approved fields to be updated
  for (const field of allowedUpdateFields) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      updateData[field] = req.body[field];
    }
  }

  const application = await Application.findOneAndUpdate(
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

  if (!application) {
    return next(new AppError('Application not found', 404));
  }

  res.status(200).json({
    success: true,
    data: application,
  });
});

// DELETE APPLICATION
export const deleteApplication = asyncHandler(async (req, res, next) => {
  const application = await Application.findOne({
    _id: req.params.id,
    user: req.user.userId,
  });

  if (!application) {
    return next(new AppError('Application not found', 404));
  }

  // Delete related interviews before deleting the application
  await Interview.deleteMany({
    application: application._id,
    user: req.user.userId,
  });

  await application.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Application and related interviews deleted successfully',
  });
});
