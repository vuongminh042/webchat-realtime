import { Router } from 'express';
import healthRouter from '../modules/health/health.routes.js';
import authRouter from '../modules/auth/auth.routes.js';
import adminRouter from '../modules/admin/admin.routes.js';

const router = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(adminRouter);

export default router;
