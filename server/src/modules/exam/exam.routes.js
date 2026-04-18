import { Router } from 'express';
import * as examController from './exam.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';
import { validate } from '../../middleware/validate.js';
import { createExamSchema, examIdParamSchema, bulkMarksSchema } from './exam.schema.js';

const router = Router();

router.use(authenticate);

// Teacher endpoints
router.post('/', requireRole('TEACHER', 'ADMIN'), validate(createExamSchema), examController.createExam);
router.post('/:id/marks', requireRole('TEACHER', 'ADMIN'), validate(examIdParamSchema, 'params'), validate(bulkMarksSchema), examController.bulkEnterMarks);
router.patch('/:id/publish', requireRole('TEACHER', 'ADMIN'), validate(examIdParamSchema, 'params'), examController.publishMarks);
router.patch('/:id/reopen', requireRole('TEACHER', 'ADMIN'), validate(examIdParamSchema, 'params'), examController.reopenExam);
router.get('/:id/marks', requireRole('TEACHER', 'ADMIN'), validate(examIdParamSchema, 'params'), examController.getExamMarks);

// Student endpoint
router.get('/:id/my-marks', requireRole('STUDENT'), validate(examIdParamSchema, 'params'), examController.getMyMarks);

// Shared
router.get('/', examController.getExams);

export default router;
