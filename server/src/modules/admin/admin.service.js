import mongoose from 'mongoose';
import { User } from '../../models/user.model.js';
import AppError from '../../utils/app-error.js';
import { toPublicUser } from '../auth/auth.service.js';

const USER_LIST_LIMIT = 250;

function monthStart(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export async function listUsers() {
  const [users, total] = await Promise.all([
    User.find()
      .sort({ createdAt: -1 })
      .limit(USER_LIST_LIMIT)
      .select('-passwordHash -tokenVersion')
      .lean(),
    User.countDocuments(),
  ]);
  return {
    users: users.map((user) => ({
      ...toPublicUser(user),
      name: user.fullName,
      email: user.email || user.phone || '',
      joinedAt: user.createdAt,
    })),
    total,
    limit: USER_LIST_LIMIT,
  };
}

export async function getDashboardStats() {
  const now = new Date();
  const firstMonth = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const [total, statusCounts, adminCount, registrations] = await Promise.all([
    User.countDocuments(),
    User.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    User.countDocuments({ role: 'admin' }),
    User.aggregate([
      { $match: { createdAt: { $gte: firstMonth } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  const countsByStatus = Object.fromEntries(statusCounts.map(({ _id, count }) => [_id, count]));
  const registrationsByMonth = new Map(
    registrations.map(({ _id, count }) => [`${_id.year}-${_id.month}`, count])
  );
  const registrationTrend = Array.from({ length: 6 }, (_value, index) => {
    const date = new Date(firstMonth.getFullYear(), firstMonth.getMonth() + index, 1);
    return {
      label: new Intl.DateTimeFormat('vi-VN', { month: 'short' }).format(date),
      value: registrationsByMonth.get(`${date.getFullYear()}-${date.getMonth() + 1}`) || 0,
    };
  });

  return {
    total,
    active: countsByStatus.active || 0,
    suspended: countsByStatus.suspended || 0,
    admins: adminCount,
    registrationTrend,
  };
}

export async function deleteUser(userId) {
  if (!mongoose.isValidObjectId(userId)) {
    throw new AppError(400, 'Invalid user ID.');
  }

  const user = await User.findById(userId);
  if (!user) throw new AppError(404, 'User account was not found.');
  if (user.isSystemAdmin) {
    throw new AppError(403, 'The system administrator account cannot be deleted.');
  }

  await user.deleteOne();
  return toPublicUser(user);
}
