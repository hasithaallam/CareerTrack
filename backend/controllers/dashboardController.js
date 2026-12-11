
import mongoose from 'mongoose';
import Application from '../models/Application.js';
import Interview from '../models/Interview.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user.userId || req.user.id || req.user._id;
  const userObjectId = new mongoose.Types.ObjectId(userId);

  // Last 6 months date range
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Fetch dashboard data in parallel
  const [
    stats,
    monthlyStats,
    recentApplications,
    upcomingInterviews,
  ] = await Promise.all([
    // Application status statistics
    Application.aggregate([
      {
        $match: { user: userObjectId },
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]),

    // Monthly application trends
    Application.aggregate([
      {
        $match: {
          user: userObjectId,
          appliedDate: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: '%Y-%m',
              date: '$appliedDate',
            },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]),

    // Latest 5 applications
    Application.find({ user: userObjectId })
      .select('company role status location jobType appliedDate salary')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),

    // Upcoming 5 scheduled interviews
    Interview.find({
      $and: [
        {
          $or: [
            { user: userObjectId },
            { userId: userObjectId },
          ],
        },
        { status: 'Scheduled' },
        {
          $or: [
            { scheduledAt: { $gte: new Date() } },
            { interviewDate: { $gte: today } },
          ],
        },
      ],
    })
      .populate('application', 'company role')
      .populate('applicationId', 'company role')
      .sort({ scheduledAt: 1, interviewDate: 1 })
      .limit(5)
      .lean(),
  ]);

  // Initialize status counts
  const statusCounts = {
    Applied: 0,
    Interview: 0,
    Assessment: 0,
    Offer: 0,
    Rejected: 0,
    Withdrawn: 0,
  };

  stats.forEach((item) => {
    statusCounts[item._id] = item.count;
  });

  const totalApplications = Object.values(statusCounts).reduce(
    (total, count) => total + count,
    0
  );

  // Calculate offer conversion rate
  const successRate =
    totalApplications > 0
      ? Number(
          ((statusCounts.Offer / totalApplications) * 100).toFixed(1)
        )
      : 0;

  res.status(200).json({
    success: true,
    data: {
      totalApplications,
      applied: statusCounts.Applied,
      interviews: statusCounts.Interview,
      assessments: statusCounts.Assessment,
      offers: statusCounts.Offer,
      rejected: statusCounts.Rejected,
      withdrawn: statusCounts.Withdrawn,

      statusCounts,
      successRate,

      monthlyStats: monthlyStats.map((item) => ({
        month: item._id,
        count: item.count,
      })),

      recentApplications,
      upcomingInterviews,
    },
  });
});
