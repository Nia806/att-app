import { Router } from 'express';
import * as batchController from './batch.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';
import { validate } from '../../middleware/validate.js';
import { createBatchSchema, batchIdParamSchema } from './batch.schema.js';
import { uploadExcel } from '../../lib/fileUpload.js';

const router = Router();

router.use(authenticate);

router.post('/', requireRole('ADMIN', 'TEACHER'), validate(createBatchSchema), batchController.createBatch);
router.get('/', batchController.getBatches);
router.get('/:id', validate(batchIdParamSchema, 'params'), batchController.getBatchById);
router.post('/:id/enroll', requireRole('ADMIN', 'TEACHER'), validate(batchIdParamSchema, 'params'), uploadExcel.single('roster'), batchController.enrollStudents);
router.get('/:id/students', requireRole('ADMIN', 'TEACHER'), validate(batchIdParamSchema, 'params'), batchController.getBatchStudents);

export default router;
