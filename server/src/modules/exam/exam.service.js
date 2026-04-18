import { prisma } from '../../lib/prisma.js';
import { createAuditLog, getClientIp } from '../../lib/auditLog.js';

/**
 * Calculate grade letter from percentage
 */
function calculateGrade(percentage) {
  if (percentage >= 90) return 'A';
  if (percentage >= 80) return 'B';
  if (percentage >= 70) return 'C';
  if (percentage >= 60) return 'D';
  return 'F';
}

/**
 * Create a new exam
 */
export async function createExam({ batchId, name, subject, examDate, maxMarks }, user, req) {
  const batch = await prisma.batch.findUnique({ where: { id: batchId } });
  if (!batch) {
    const error = new Error('Batch not found');
    error.statusCode = 404;
    throw error;
  }

  const exam = await prisma.exam.create({
    data: {
      batchId,
      teacherId: user.id,
      name,
      subject,
      examDate: new Date(examDate),
      maxMarks,
    },
    include: {
      batch: { select: { name: true } },
    },
  });

  await createAuditLog({
    userId: user.id,
    action: 'EXAM_CREATED',
    entityType: 'Exam',
    entityId: exam.id,
    details: { name, subject, batchId, maxMarks },
    ipAddress: getClientIp(req),
  });

  return exam;
}

/**
 * Get exams (filtered by role)
 */
export async function getExams(user, batchId) {
  const where = {};
  if (batchId) where.batchId = batchId;

  if (user.role === 'TEACHER') {
    where.teacherId = user.id;
  } else if (user.role === 'STUDENT') {
    where.batch = {
      enrollments: { some: { userId: user.id } },
    };
  }

  return prisma.exam.findMany({
    where,
    include: {
      batch: { select: { name: true } },
      teacher: { select: { fullName: true } },
      _count: { select: { marks: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

/**
 * Bulk enter marks for an exam
 */
export async function bulkEnterMarks(examId, marksData, user, req) {
  const exam = await prisma.exam.findUnique({ where: { id: examId } });
  if (!exam) {
    const error = new Error('Exam not found');
    error.statusCode = 404;
    throw error;
  }
  if (user.role === 'TEACHER' && exam.teacherId !== user.id) {
    const error = new Error('Not authorized');
    error.statusCode = 403;
    throw error;
  }
  if (exam.isPublished) {
    const error = new Error('Exam marks are published and locked. Reopen to edit.');
    error.statusCode = 400;
    throw error;
  }

  const results = [];

  for (const entry of marksData) {
    if (entry.marksObtained > exam.maxMarks) {
      const error = new Error(`Marks for student ${entry.studentId} exceed maximum (${exam.maxMarks})`);
      error.statusCode = 400;
      throw error;
    }

    const percentage = (entry.marksObtained / exam.maxMarks) * 100;
    const grade = calculateGrade(percentage);

    const mark = await prisma.examMark.upsert({
      where: {
        examId_studentId: { examId, studentId: entry.studentId },
      },
      update: {
        marksObtained: entry.marksObtained,
        grade,
        remarks: entry.remarks || null,
      },
      create: {
        examId,
        studentId: entry.studentId,
        marksObtained: entry.marksObtained,
        grade,
        remarks: entry.remarks || null,
      },
    });

    results.push(mark);
  }

  return results;
}

/**
 * Publish exam marks
 */
export async function publishMarks(examId, user, req) {
  const exam = await prisma.exam.findUnique({ where: { id: examId } });
  if (!exam) {
    const error = new Error('Exam not found');
    error.statusCode = 404;
    throw error;
  }
  if (user.role === 'TEACHER' && exam.teacherId !== user.id) {
    const error = new Error('Not authorized');
    error.statusCode = 403;
    throw error;
  }

  const [updatedExam] = await prisma.$transaction([
    prisma.exam.update({
      where: { id: examId },
      data: { isPublished: true, publishedAt: new Date() },
    }),
    prisma.examMark.updateMany({
      where: { examId },
      data: { isPublished: true },
    }),
  ]);

  await createAuditLog({
    userId: user.id,
    action: 'MARKS_PUBLISHED',
    entityType: 'Exam',
    entityId: examId,
    details: { examName: exam.name },
    ipAddress: getClientIp(req),
  });

  return updatedExam;
}

/**
 * Reopen exam for editing (with audit trail)
 */
export async function reopenExam(examId, user, req) {
  const exam = await prisma.exam.findUnique({ where: { id: examId } });
  if (!exam) {
    const error = new Error('Exam not found');
    error.statusCode = 404;
    throw error;
  }
  if (user.role === 'TEACHER' && exam.teacherId !== user.id) {
    const error = new Error('Not authorized');
    error.statusCode = 403;
    throw error;
  }
  if (!exam.isPublished) {
    const error = new Error('Exam is not published');
    error.statusCode = 400;
    throw error;
  }

  const [updatedExam] = await prisma.$transaction([
    prisma.exam.update({
      where: { id: examId },
      data: { isPublished: false },
    }),
    prisma.examMark.updateMany({
      where: { examId },
      data: { isPublished: false },
    }),
  ]);

  await createAuditLog({
    userId: user.id,
    action: 'MARKS_REOPENED',
    entityType: 'Exam',
    entityId: examId,
    details: { examName: exam.name, previousPublishDate: exam.publishedAt },
    ipAddress: getClientIp(req),
  });

  return updatedExam;
}

/**
 * Get all marks for an exam (teacher)
 */
export async function getExamMarks(examId, user) {
  const exam = await prisma.exam.findUnique({ where: { id: examId } });
  if (!exam) {
    const error = new Error('Exam not found');
    error.statusCode = 404;
    throw error;
  }
  if (user.role === 'TEACHER' && exam.teacherId !== user.id) {
    const error = new Error('Not authorized');
    error.statusCode = 403;
    throw error;
  }

  const marks = await prisma.examMark.findMany({
    where: { examId },
    include: {
      student: { select: { id: true, fullName: true, enrollmentNumber: true } },
    },
    orderBy: { student: { fullName: 'asc' } },
  });

  return { exam, marks };
}

/**
 * Student gets their own marks (IDOR-safe)
 */
export async function getMyMarks(examId, studentId) {
  const exam = await prisma.exam.findUnique({
    where: { id: examId },
    select: { id: true, name: true, subject: true, maxMarks: true, isPublished: true, examDate: true },
  });

  if (!exam) {
    const error = new Error('Exam not found');
    error.statusCode = 404;
    throw error;
  }

  if (!exam.isPublished) {
    return { exam, marks: null, message: 'Marks not yet published' };
  }

  const mark = await prisma.examMark.findUnique({
    where: {
      examId_studentId: { examId, studentId },
    },
  });

  if (!mark) {
    return { exam, marks: null, message: 'No marks found for this exam' };
  }

  const percentage = (mark.marksObtained / exam.maxMarks) * 100;

  return {
    exam,
    marks: {
      ...mark,
      percentage: Math.round(percentage * 100) / 100,
    },
  };
}
