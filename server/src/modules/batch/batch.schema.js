import { z } from 'zod';

export const createBatchSchema = z.object({
  name: z.string().min(1, 'Batch name is required').max(100),
  year: z.coerce.number().int().min(2000).max(2100),
  semester: z.coerce.number().int().min(1).max(8),
});

export const batchIdParamSchema = z.object({
  id: z.string().uuid('Invalid batch ID'),
});
