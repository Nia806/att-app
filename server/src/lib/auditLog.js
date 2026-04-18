import { prisma } from './prisma.js';

/**
 * Create an audit log entry
 * @param {Object} params
 * @param {string} [params.userId] - The user performing the action
 * @param {string} params.action - The audit action (enum value)
 * @param {string} [params.entityType] - Type of entity affected
 * @param {string} [params.entityId] - ID of entity affected
 * @param {Object} [params.details] - Additional details (JSON)
 * @param {string} [params.ipAddress] - Client IP address
 */
export async function createAuditLog({ userId, action, entityType, entityId, details, ipAddress }) {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        entityType,
        entityId,
        details: details || undefined,
        ipAddress,
      },
    });
  } catch (error) {
    // Audit log failures should not break the main flow
    console.error('Audit log error:', error.message);
  }
}

/**
 * Get client IP from request
 */
export function getClientIp(req) {
  return req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || 'unknown';
}
