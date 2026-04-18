import { prisma } from '../../lib/prisma.js';
import { createAuditLog, getClientIp } from '../../lib/auditLog.js';
import XLSX from 'xlsx';
import fs from 'fs';

/**
 * Create a new batch
 */
export async function createBatch({ name, year, semester }, user, req) {
  const batch = await prisma.batch.create({
    data: {
      name,
      year,
      semester,
      createdById: user.id,
    },
  });

  await createAuditLog({
    userId: user.id,
    action: 'BATCH_CREATED',
    entityType: 'Batch',
    entityId: batch.id,
    details: { name, year, semester },
    ipAddress: getClientIp(req),
  });

  return batch;
}

/**
 * Get all batches (filtered by role)
 */
export async function getBatches(user) {
  if (user.role === 'ADMIN') {
    return prisma.batch.findMany({
      include: {
        _count: { select: { enrollments: true } },
        createdBy: { select: { fullName: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  if (user.role === 'TEACHER') {
    return prisma.batch.findMany({
      where: { createdById: user.id },
      include: {
        _count: { select: { enrollments: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Student — return batches they are enrolled in
  return prisma.batch.findMany({
    where: {
      enrollments: { some: { userId: user.id } },
    },
    include: {
      _count: { select: { enrollments: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

/**
 * Get a batch by ID
 */
export async function getBatchById(batchId) {
  const batch = await prisma.batch.findUnique({
    where: { id: batchId },
    include: {
      enrollments: {
        include: {
          user: {
            select: { id: true, fullName: true, email: true, enrollmentNumber: true, role: true },
          },
        },
      },
      createdBy: { select: { fullName: true } },
      _count: { select: { enrollments: true, sessions: true, assignments: true, exams: true } },
    },
  });

  if (!batch) {
    const error = new Error('Batch not found');
    error.statusCode = 404;
    throw error;
  }

  return batch;
}

/**
 * Enroll students from Excel roster upload
 */
export async function enrollFromExcel(batchId, filePath, user, req) {
  const batch = await prisma.batch.findUnique({ where: { id: batchId } });
  if (!batch) {
    const error = new Error('Batch not found');
    error.statusCode = 404;
    throw error;
  }

  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

  const results = { enrolled: 0, skipped: 0, errors: [] };

  for (const row of data) {
    const enrollmentNumber = row['Enrollment Number'] || row['enrollment_number'] || row['EnrollmentNumber'];
    if (!enrollmentNumber) {
      results.errors.push(`Row missing enrollment number: ${JSON.stringify(row)}`);
      continue;
    }

    const student = await prisma.user.findUnique({
      where: { enrollmentNumber: String(enrollmentNumber) },
    });

    if (!student) {
      results.errors.push(`Student not found: ${enrollmentNumber}`);
      continue;
    }

    try {
      await prisma.batchEnrollment.create({
        data: { userId: student.id, batchId },
      });
      results.enrolled++;
    } catch (e) {
      if (e.code === 'P2002') {
        results.skipped++;
      } else {
        results.errors.push(`Error enrolling ${enrollmentNumber}: ${e.message}`);
      }
    }
  }

  // Clean up uploaded file
  try { fs.unlinkSync(filePath); } catch {}

  return results;
}

/**
 * Get students in a batch
 */
export async function getBatchStudents(batchId) {
  const enrollments = await prisma.batchEnrollment.findMany({
    where: { batchId },
    include: {
      user: {
        select: { id: true, fullName: true, email: true, enrollmentNumber: true, role: true },
      },
    },
  });

  return enrollments.map(e => e.user);
}
