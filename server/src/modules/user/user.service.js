import { prisma } from '../../lib/prisma.js';
import { createAuditLog, getClientIp } from '../../lib/auditLog.js';

/**
 * Get all users (admin only)
 */
export async function getAllUsers(query) {
  const { role, search, page = 1, limit = 50 } = query;
  const where = {};

  if (role) where.role = role;
  if (search) {
    where.OR = [
      { fullName: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { enrollmentNumber: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        fullName: true,
        email: true,
        enrollmentNumber: true,
        role: true,
        isLocked: true,
        createdAt: true,
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.user.count({ where }),
  ]);

  return { users, total, page, totalPages: Math.ceil(total / limit) };
}

/**
 * Update a user's role (admin only)
 */
export async function updateUserRole(userId, newRole, adminUser, req) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  const oldRole = user.role;

  const updated = await prisma.user.update({
    where: { id: userId },
    data: { role: newRole },
    select: {
      id: true,
      fullName: true,
      email: true,
      enrollmentNumber: true,
      role: true,
    },
  });

  await createAuditLog({
    userId: adminUser.id,
    action: 'ROLE_CHANGE',
    entityType: 'User',
    entityId: userId,
    details: { oldRole, newRole, targetUser: user.email },
    ipAddress: getClientIp(req),
  });

  return updated;
}

/**
 * Get current user profile
 */
export async function getMe(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      fullName: true,
      email: true,
      enrollmentNumber: true,
      role: true,
      createdAt: true,
    },
  });

  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  return user;
}
