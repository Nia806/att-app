import { prisma } from '../../lib/prisma.js';
import { createAuditLog, getClientIp } from '../../lib/auditLog.js';

/**
 * Create a new assignment
 */
export async function createAssignment({ batchId, title, description, dueDate, maxMarks }, user, req) {
  const batch = await prisma.batch.findUnique({ where: { id: batchId } });
  if (!batch) {
    const error = new Error('Batch not found');
    error.statusCode = 404;
    throw error;
  }

  const assignment = await prisma.assignment.create({
    data: {
      batchId,
      teacherId: user.id,
      title,
      description,
      dueDate: new Date(dueDate),
      maxMarks,
    },
    include: {
      batch: { select: { name: true } },
    },
  });

  await createAuditLog({
    userId: user.id,
    action: 'ASSIGNMENT_CREATED',
    entityType: 'Assignment',
    entityId: assignment.id,
    details: { title, batchId, maxMarks },
    ipAddress: getClientIp(req),
  });

  return assignment;
}

/**
 * Get assignments (filtered by role)
 */
export async function getAssignments(user, batchId) {
  const where = {};
  if (batchId) where.batchId = batchId;

  if (user.role === 'TEACHER') {
    where.teacherId = user.id;
  } else if (user.role === 'STUDENT') {
    where.batch = {
      enrollments: { some: { userId: user.id } },
    };
  }

  return prisma.assignment.findMany({
    where,
    include: {
      batch: { select: { name: true } },
      teacher: { select: { fullName: true } },
      _count: { select: { submissions: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

/**
 * Get assignment detail
 */
export async function getAssignmentById(assignmentId) {
  const assignment = await prisma.assignment.findUnique({
    where: { id: assignmentId },
    include: {
      batch: { select: { name: true } },
      teacher: { select: { fullName: true } },
      _count: { select: { submissions: true } },
    },
  });

  if (!assignment) {
    const error = new Error('Assignment not found');
    error.statusCode = 404;
    throw error;
  }

  return assignment;
}

/**
 * Student submits assignment (text or file)
 */
export async function submitAssignment(assignmentId, studentId, { textContent, file }) {
  const assignment = await prisma.assignment.findUnique({
    where: { id: assignmentId },
    include: { batch: { include: { enrollments: true } } },
  });

  if (!assignment) {
    const error = new Error('Assignment not found');
    error.statusCode = 404;
    throw error;
  }

  // Check enrollment
  const isEnrolled = assignment.batch.enrollments.some(e => e.userId === studentId);
  if (!isEnrolled) {
    const error = new Error('You are not enrolled in this batch');
    error.statusCode = 403;
    throw error;
  }

  // Check due date
  if (new Date() > assignment.dueDate) {
    const error = new Error('Submission deadline has passed');
    error.statusCode = 400;
    throw error;
  }

  const data = {
    assignmentId,
    studentId,
    textContent: textContent || null,
    filePath: file?.path || null,
    fileName: file?.originalname || null,
    fileMime: file?.mimetype || null,
  };

  const submission = await prisma.assignmentSubmission.upsert({
    where: {
      assignmentId_studentId: { assignmentId, studentId },
    },
    update: {
      ...data,
      submittedAt: new Date(),
    },
    create: data,
  });

  return submission;
}

/**
 * Teacher gets all submissions for an assignment
 */
export async function getSubmissions(assignmentId, user) {
  const assignment = await prisma.assignment.findUnique({ where: { id: assignmentId } });
  if (!assignment) {
    const error = new Error('Assignment not found');
    error.statusCode = 404;
    throw error;
  }
  if (user.role === 'TEACHER' && assignment.teacherId !== user.id) {
    const error = new Error('Not authorized');
    error.statusCode = 403;
    throw error;
  }

  return prisma.assignmentSubmission.findMany({
    where: { assignmentId },
    include: {
      student: { select: { id: true, fullName: true, enrollmentNumber: true } },
    },
    orderBy: { submittedAt: 'desc' },
  });
}

/**
 * Teacher grades a submission
 */
export async function gradeSubmission(submissionId, { marks, remarks }, user, req) {
  const submission = await prisma.assignmentSubmission.findUnique({
    where: { id: submissionId },
    include: { assignment: true },
  });

  if (!submission) {
    const error = new Error('Submission not found');
    error.statusCode = 404;
    throw error;
  }

  if (user.role === 'TEACHER' && submission.assignment.teacherId !== user.id) {
    const error = new Error('Not authorized');
    error.statusCode = 403;
    throw error;
  }

  if (marks > submission.assignment.maxMarks) {
    const error = new Error(`Marks cannot exceed ${submission.assignment.maxMarks}`);
    error.statusCode = 400;
    throw error;
  }

  const updated = await prisma.assignmentSubmission.update({
    where: { id: submissionId },
    data: {
      marks,
      remarks,
      gradedAt: new Date(),
      gradedById: user.id,
    },
    include: {
      student: { select: { fullName: true, enrollmentNumber: true } },
    },
  });

  await createAuditLog({
    userId: user.id,
    action: 'ASSIGNMENT_GRADED',
    entityType: 'AssignmentSubmission',
    entityId: submissionId,
    details: { marks, remarks, studentId: submission.studentId, assignmentId: submission.assignmentId },
    ipAddress: getClientIp(req),
  });

  return updated;
}

/**
 * Student gets their own submission (IDOR-safe)
 */
export async function getMySubmission(assignmentId, studentId) {
  const submission = await prisma.assignmentSubmission.findUnique({
    where: {
      assignmentId_studentId: { assignmentId, studentId },
    },
    include: {
      assignment: {
        select: { title: true, maxMarks: true, dueDate: true },
      },
    },
  });

  return submission;
}
