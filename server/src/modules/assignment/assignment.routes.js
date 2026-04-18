import { Router } from 'express';
import * as assignmentController from './assignment.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';
import { validate } from '../../middleware/validate.js';
import {
  createAssignmentSchema,
  assignmentIdParamSchema,
  submissionIdParamSchema,
  gradeSubmissionSchema,
} from './assignment.schema.js';
import { uploadAssignment } from '../../lib/fileUpload.js';

const router = Router();

router.use(authenticate);

// Teacher endpoints
router.post('/', requireRole('TEACHER', 'ADMIN'), validate(createAssignmentSchema), assignmentController.createAssignment);
router.get('/:id/submissions', requireRole('TEACHER', 'ADMIN'), validate(assignmentIdParamSchema, 'params'), assignmentController.getSubmissions);
router.patch('/submissions/:id/grade', requireRole('TEACHER', 'ADMIN'), validate(submissionIdParamSchema, 'params'), validate(gradeSubmissionSchema), assignmentController.gradeSubmission);

// Student endpoints
router.post('/:id/submit', requireRole('STUDENT'), validate(assignmentIdParamSchema, 'params'), uploadAssignment.single('file'), assignmentController.submitAssignment);
router.get('/:id/my-submission', requireRole('STUDENT'), validate(assignmentIdParamSchema, 'params'), assignmentController.getMySubmission);

// Shared endpoints
router.get('/', assignmentController.getAssignments);
router.get('/:id', validate(assignmentIdParamSchema, 'params'), assignmentController.getAssignmentById);

export default router;
