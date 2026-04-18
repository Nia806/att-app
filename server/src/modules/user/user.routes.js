import { Router } from 'express';
import * as userController from './user.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';
import { validate } from '../../middleware/validate.js';
import { updateRoleSchema, userIdParamSchema } from './user.schema.js';

const router = Router();

router.use(authenticate);

router.get('/me', userController.getMe);
router.get('/', requireRole('ADMIN'), userController.getAllUsers);
router.patch('/:id/role', requireRole('ADMIN'), validate(userIdParamSchema, 'params'), validate(updateRoleSchema), userController.updateRole);

export default router;
