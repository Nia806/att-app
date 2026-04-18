import { z } from 'zod';

export const updateRoleSchema = z.object({
  role: z.enum(['ADMIN', 'TEACHER', 'STUDENT'], { message: 'Role must be ADMIN, TEACHER, or STUDENT' }),
});

export const userIdParamSchema = z.object({
  id: z.string().uuid('Invalid user ID'),
});
