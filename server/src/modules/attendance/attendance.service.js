import { prisma } from '../../lib/prisma.js';
import { createAuditLog, getClientIp } from '../../lib/auditLog.js';

/**
 * Create a new attendance session
 */
export async function createSession({ batchId, date }, user, req) {
  const batch = await prisma.batch.findUnique({ where: { id: batchId } });
  if (!batch) {
    const error = new Error('Batch not found');
    error.statusCode = 404;
    throw error;
  }

  const session = await prisma.attendanceSession.create({
    data: {
      batchId,
      teacherId: user.id,
      date: date ? new Date(date) : new Date(),
      status: 'CREATED',
    },
    include: {
      batch: { select: { name: true } },
    },
  });

  await createAuditLog({
    userId: user.id,
    action: 'SESSION_CREATED',
    entityType: 'AttendanceSession',
    entityId: session.id,
    details: { batchId, batchName: session.batch.name },
    ipAddress: getClientIp(req),
  });

  return session;
}

/**
 * Start an attendance session
 */
export async function startSession(sessionId, user, req) {
  const session = await prisma.attendanceSession.findUnique({ where: { id: sessionId } });
  if (!session) {
    const error = new Error('Session not found');
    error.statusCode = 404;
    throw error;
  }
  if (session.teacherId !== user.id) {
    const error = new Error('Not authorized');
    error.statusCode = 403;
    throw error;
  }
  if (session.status !== 'CREATED') {
    const error = new Error('Session can only be started from CREATED status');
    error.statusCode = 400;
    throw error;
  }

  const updated = await prisma.attendanceSession.update({
    where: { id: sessionId },
    data: { status: 'STARTED', startedAt: new Date() },
    include: { batch: { select: { name: true } } },
  });

  await createAuditLog({
    userId: user.id,
    action: 'SESSION_STARTED',
    entityType: 'AttendanceSession',
    entityId: sessionId,
    ipAddress: getClientIp(req),
  });

  return updated;
}

/**
 * Stop an attendance session
 */
export async function stopSession(sessionId, user, req) {
  const session = await prisma.attendanceSession.findUnique({ where: { id: sessionId } });
  if (!session) {
    const error = new Error('Session not found');
    error.statusCode = 404;
    throw error;
  }
  if (session.teacherId !== user.id) {
    const error = new Error('Not authorized');
    error.statusCode = 403;
    throw error;
  }
  if (session.status !== 'STARTED') {
    const error = new Error('Session can only be stopped from STARTED status');
    error.statusCode = 400;
    throw error;
  }

  const updated = await prisma.attendanceSession.update({
    where: { id: sessionId },
    data: { status: 'STOPPED', stoppedAt: new Date() },
    include: { batch: { select: { name: true } } },
  });

  await createAuditLog({
    userId: user.id,
    action: 'SESSION_STOPPED',
    entityType: 'AttendanceSession',
    entityId: sessionId,
    ipAddress: getClientIp(req),
  });

  return updated;
}

/**
 * Student marks their own attendance
 */
export async function markAttendance(sessionId, studentId, status, io) {
  const session = await prisma.attendanceSession.findUnique({
    where: { id: sessionId },
    include: { batch: { include: { enrollments: true } } },
  });

  if (!session) {
    const error = new Error('Session not found');
    error.statusCode = 404;
    throw error;
  }
  if (session.status !== 'STARTED') {
    const error = new Error('Session is not active');
    error.statusCode = 400;
    throw error;
  }

  // Check student is enrolled in the batch
  const isEnrolled = session.batch.enrollments.some(e => e.userId === studentId);
  if (!isEnrolled) {
    const error = new Error('You are not enrolled in this batch');
    error.statusCode = 403;
    throw error;
  }

  const record = await prisma.attendanceRecord.upsert({
    where: {
      sessionId_studentId: { sessionId, studentId },
    },
    update: { status, markedAt: new Date() },
    create: {
      sessionId,
      studentId,
      status,
      markedAt: new Date(),
    },
    include: {
      student: { select: { fullName: true, enrollmentNumber: true } },
    },
  });

  // Broadcast live count via Socket.IO
  if (io) {
    const count = await prisma.attendanceRecord.count({
      where: { sessionId, status: 'PRESENT' },
    });
    const total = session.batch.enrollments.length;
    io.to(`session:${sessionId}`).emit('attendance:count', {
      sessionId,
      presentCount: count,
      totalStudents: total,
    });
  }

  return record;
}

/**
 * Teacher corrects an attendance record
 */
export async function correctRecord(recordId, { status, correctionReason }, user, req) {
  const record = await prisma.attendanceRecord.findUnique({
    where: { id: recordId },
    include: { session: true },
  });

  if (!record) {
    const error = new Error('Record not found');
    error.statusCode = 404;
    throw error;
  }
  if (record.session.teacherId !== user.id) {
    const error = new Error('Not authorized');
    error.statusCode = 403;
    throw error;
  }

  const oldStatus = record.status;

  const updated = await prisma.attendanceRecord.update({
    where: { id: recordId },
    data: {
      status,
      correctedById: user.id,
      correctionReason,
    },
    include: {
      student: { select: { fullName: true, enrollmentNumber: true } },
    },
  });

  await createAuditLog({
    userId: user.id,
    action: 'ATTENDANCE_CORRECTION',
    entityType: 'AttendanceRecord',
    entityId: recordId,
    details: { oldStatus, newStatus: status, correctionReason, studentId: record.studentId },
    ipAddress: getClientIp(req),
  });

  return updated;
}

/**
 * Get session records
 */
export async function getSessionRecords(sessionId) {
  const session = await prisma.attendanceSession.findUnique({
    where: { id: sessionId },
    include: {
      batch: { select: { name: true } },
      teacher: { select: { fullName: true } },
      records: {
        include: {
          student: { select: { id: true, fullName: true, enrollmentNumber: true } },
          correctedBy: { select: { fullName: true } },
        },
        orderBy: { markedAt: 'asc' },
      },
    },
  });

  if (!session) {
    const error = new Error('Session not found');
    error.statusCode = 404;
    throw error;
  }

  return session;
}

/**
 * Get sessions for a batch (teacher view)
 */
export async function getBatchSessions(batchId, user) {
  const where = { batchId };
  if (user.role === 'TEACHER') {
    where.teacherId = user.id;
  }

  return prisma.attendanceSession.findMany({
    where,
    include: {
      batch: { select: { name: true } },
      _count: { select: { records: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

/**
 * Get student's attendance history
 */
export async function getStudentHistory(studentId, batchId) {
  const where = { studentId };
  if (batchId) {
    where.session = { batchId };
  }

  const records = await prisma.attendanceRecord.findMany({
    where,
    include: {
      session: {
        include: {
          batch: { select: { name: true } },
          teacher: { select: { fullName: true } },
        },
      },
    },
    orderBy: { markedAt: 'desc' },
  });

  return records;
}

/**
 * Export session records as CSV data
 */
export async function exportSessionCSV(sessionId) {
  const session = await getSessionRecords(sessionId);

  const headers = ['Enrollment Number', 'Student Name', 'Status', 'Marked At', 'Corrected By', 'Correction Reason'];
  const rows = session.records.map(r => [
    r.student.enrollmentNumber,
    r.student.fullName,
    r.status,
    r.markedAt.toISOString(),
    r.correctedBy?.fullName || '',
    r.correctionReason || '',
  ]);

  const csv = [headers.join(','), ...rows.map(r => r.map(v => `"${v}"`).join(','))].join('\n');

  return { csv, filename: `attendance_${session.batch.name}_${session.date.toISOString().split('T')[0]}.csv` };
}
