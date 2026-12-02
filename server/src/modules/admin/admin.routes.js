import { Router } from 'express';
import { authenticate, requireAdmin } from '../auth/auth.middleware.js';
import { getStats, getUsers, removeUser } from './admin.controller.js';

const router = Router();

router.use('/admin', authenticate, requireAdmin);
router.get('/admin/users', getUsers);
router.get('/admin/stats', getStats);
router.delete('/admin/users/:userId', removeUser);

export default router;
