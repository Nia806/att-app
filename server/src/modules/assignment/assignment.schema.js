import { z } from 'zod';

export const createAssignmentSchema = z.object({
  batchId: z.string().uuid('Invalid batch ID'),
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(5000).optional(),
  dueDate: z.string().datetime('Invalid date format'),
  maxMarks: z.coerce.number().int().min(1).max(1000),
});

export const assignmentIdParamSchema = z.object({
  id: z.string().uuid('Invalid assignment ID'),
});

export const submissionIdParamSchema = z.object({
  id: z.string().uuid('Invalid submission ID'),
});

export const gradeSubmissionSchema = z.object({
  marks: z.coerce.number().min(0),
  remarks: z.string().max(1000).optional(),
});

export const textSubmissionSchema = z.object({
  textContent: z.string().min(1, 'Submission text is required').max(10000),
});
