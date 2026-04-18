import { prisma } from '../../lib/prisma.js';
import { hashPassword, verifyPassword } from '../../lib/password.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../../lib/jwt.js';
import { createAuditLog, getClientIp } from '../../lib/auditLog.js';
import { env } from '../../config/env.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Register a new user (defaults to STUDENT role)
 */
export async function signup({ fullName, email, enrollmentNumber, password }, req) {
  // Check if email or enrollment number already exists
  const existing = await prisma.user.findFirst({
    where: {
      OR: [{ email }, { enrollmentNumber }],
    },
  });

  if (existing) {
    const error = new Error('An account with this email or enrollment number already exists');
    error.statusCode = 409;
    throw error;
  }

  const passwordHash = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      fullName,
      email,
      enrollmentNumber,
      passwordHash,
      role: 'STUDENT',
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      enrollmentNumber: true,
      role: true,
      createdAt: true,
    },
  });

  await createAuditLog({
    userId: user.id,
    action: 'SIGNUP',
    entityType: 'User',
    entityId: user.id,
    ipAddress: getClientIp(req),
  });

  return user;
}

/**
 * Login with email and password
 */
export async function login({ email, password }, req) {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    await createAuditLog({
      action: 'LOGIN_FAILED',
      details: { email, reason: 'User not found' },
      ipAddress: getClientIp(req),
    });
    const error = new Error('Invalid credentials');
    error.statusCode = 401;
    throw error;
  }

  // Check if account is locked
  if (user.isLocked) {
    if (user.lockedUntil && new Date() > user.lockedUntil) {
      // Lockout expired, reset
      await prisma.user.update({
        where: { id: user.id },
        data: { isLocked: false, failedAttempts: 0, lockedUntil: null },
      });
    } else {
      const error = new Error('Account is locked. Please try again later.');
      error.statusCode = 423;
      throw error;
    }
  }

  const validPassword = await verifyPassword(user.passwordHash, password);

  if (!validPassword) {
    const attempts = user.failedAttempts + 1;
    const updateData = { failedAttempts: attempts };

    if (attempts >= env.BRUTE_FORCE_MAX_ATTEMPTS) {
      updateData.isLocked = true;
      updateData.lockedUntil = new Date(Date.now() + env.BRUTE_FORCE_LOCKOUT_MINUTES * 60 * 1000);
    }

    await prisma.user.update({
      where: { id: user.id },
      data: updateData,
    });

    await createAuditLog({
      userId: user.id,
      action: 'LOGIN_FAILED',
      entityType: 'User',
      entityId: user.id,
      details: { attempts, locked: attempts >= env.BRUTE_FORCE_MAX_ATTEMPTS },
      ipAddress: getClientIp(req),
    });

    const error = new Error('Invalid credentials');
    error.statusCode = 401;
    throw error;
  }

  // Reset failed attempts on successful login
  await prisma.user.update({
    where: { id: user.id },
    data: { failedAttempts: 0, isLocked: false, lockedUntil: null },
  });

  const tokenPayload = {
    id: user.id,
    email: user.email,
    role: user.role,
    fullName: user.fullName,
  };

  const accessToken = generateAccessToken(tokenPayload);
  const refreshToken = generateRefreshToken({ id: user.id });

  // Store refresh token in DB
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiresAt,
    },
  });

  await createAuditLog({
    userId: user.id,
    action: 'LOGIN',
    entityType: 'User',
    entityId: user.id,
    ipAddress: getClientIp(req),
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      enrollmentNumber: user.enrollmentNumber,
    },
  };
}

/**
 * Rotate refresh token
 */
export async function refreshTokens(oldRefreshToken) {
  let decoded;
  try {
    decoded = verifyRefreshToken(oldRefreshToken);
  } catch {
    const error = new Error('Invalid refresh token');
    error.statusCode = 401;
    throw error;
  }

  // Find and revoke the old token
  const storedToken = await prisma.refreshToken.findUnique({
    where: { token: oldRefreshToken },
    include: { user: true },
  });

  if (!storedToken || storedToken.revokedAt) {
    // Possible token reuse attack — revoke all tokens for this user
    if (decoded.id) {
      await prisma.refreshToken.updateMany({
        where: { userId: decoded.id },
        data: { revokedAt: new Date() },
      });
    }
    const error = new Error('Invalid refresh token');
    error.statusCode = 401;
    throw error;
  }

  if (new Date() > storedToken.expiresAt) {
    await prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { revokedAt: new Date() },
    });
    const error = new Error('Refresh token expired');
    error.statusCode = 401;
    throw error;
  }

  // Revoke old token
  await prisma.refreshToken.update({
    where: { id: storedToken.id },
    data: { revokedAt: new Date() },
  });

  const user = storedToken.user;
  const tokenPayload = {
    id: user.id,
    email: user.email,
    role: user.role,
    fullName: user.fullName,
  };

  const accessToken = generateAccessToken(tokenPayload);
  const newRefreshToken = generateRefreshToken({ id: user.id });

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await prisma.refreshToken.create({
    data: {
      token: newRefreshToken,
      userId: user.id,
      expiresAt,
    },
  });

  return { accessToken, refreshToken: newRefreshToken };
}

/**
 * Logout — revoke refresh token
 */
export async function logout(refreshToken) {
  if (!refreshToken) return;

  await prisma.refreshToken.updateMany({
    where: { token: refreshToken, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}
