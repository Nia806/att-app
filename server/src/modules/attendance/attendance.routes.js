import { Router } from 'express';
import * as attendanceController from './attendance.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';
import { validate } from '../../middleware/validate.js';
import {
  createSessionSchema,
  sessionIdParamSchema,
  markAttendanceSchema,
  correctRecordSchema,
  recordIdParamSchema,
} from './attendance.schema.js';

const router = Router();

router.use(authenticate);

// Teacher endpoints
router.post('/sessions', requireRole('TEACHER', 'ADMIN'), validate(createSessionSchema), attendanceController.createSession);
router.patch('/sessions/:id/start', requireRole('TEACHER', 'ADMIN'), validate(sessionIdParamSchema, 'params'), attendanceController.startSession);
router.patch('/sessions/:id/stop', requireRole('TEACHER', 'ADMIN'), validate(sessionIdParamSchema, 'params'), attendanceController.stopSession);
router.get('/sessions', requireRole('TEACHER', 'ADMIN'), attendanceController.getBatchSessions);
router.get('/sessions/:id/records', requireRole('TEACHER', 'ADMIN'), validate(sessionIdParamSchema, 'params'), attendanceController.getSessionRecords);
router.get('/sessions/:id/export', requireRole('TEACHER', 'ADMIN'), validate(sessionIdParamSchema, 'params'), attendanceController.exportCSV);

// Teacher correction
router.patch('/records/:id/correct', requireRole('TEACHER', 'ADMIN'), validate(recordIdParamSchema, 'params'), validate(correctRecordSchema), attendanceController.correctRecord);

// Student endpoints
router.post('/sessions/:id/mark', requireRole('STUDENT'), validate(sessionIdParamSchema, 'params'), attendanceController.markAttendance);
router.get('/history', requireRole('STUDENT'), attendanceController.getStudentHistory);

export default router;
