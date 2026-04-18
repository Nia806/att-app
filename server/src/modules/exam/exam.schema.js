import { z } from 'zod';

export const createExamSchema = z.object({
  batchId: z.string().uuid('Invalid batch ID'),
  name: z.string().min(1, 'Exam name is required').max(200),
  subject: z.string().min(1, 'Subject is required').max(200),
  examDate: z.string().datetime('Invalid date format'),
  maxMarks: z.coerce.number().int().min(1).max(1000),
});

export const examIdParamSchema = z.object({
  id: z.string().uuid('Invalid exam ID'),
});

export const bulkMarksSchema = z.object({
  marks: z.array(z.object({
    studentId: z.string().uuid('Invalid student ID'),
    marksObtained: z.coerce.number().min(0),
    remarks: z.string().max(500).optional(),
  })).min(1, 'At least one mark entry is required'),
});
