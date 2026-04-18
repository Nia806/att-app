import { z } from 'zod';

export const createSessionSchema = z.object({
  batchId: z.string().uuid('Invalid batch ID'),
  date: z.string().datetime().optional(),
});

export const sessionIdParamSchema = z.object({
  id: z.string().uuid('Invalid session ID'),
});

export const markAttendanceSchema = z.object({
  status: z.enum(['PRESENT', 'ABSENT']).default('PRESENT'),
});

export const correctRecordSchema = z.object({
  status: z.enum(['PRESENT', 'ABSENT', 'PROXY']),
  correctionReason: z.string().min(1, 'Correction reason is required').max(500),
});

export const recordIdParamSchema = z.object({
  id: z.string().uuid('Invalid record ID'),
});
