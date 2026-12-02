import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import {
  changePassword,
  currentUser,
  login,
  logout,
  register,
  updateProfile,
} from './auth.controller.js';
import { authenticate, optionallyAuthenticate } from './auth.middleware.js';
import {
  changePasswordSchema,
  loginSchema,
  profileSchema,
  registerSchema,
} from './auth.schemas.js';
import { validateBody } from '../../middlewares/validate-body.js';

const router = Router();
const createAuthRateLimit = (limit) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
      success: false,
      error: { message: 'Bạn đã thử quá nhiều lần. Vui lòng đợi 15 phút rồi thử lại.' },
    },
  });
const registerRateLimit = createAuthRateLimit(20);
const loginRateLimit = createAuthRateLimit(20);

router.post('/auth/register', registerRateLimit, validateBody(registerSchema), register);
router.post('/auth/login', loginRateLimit, validateBody(loginSchema), login);
router.post('/auth/logout', logout);
router.get('/auth/me', optionallyAuthenticate, currentUser);
router.patch('/auth/profile', authenticate, validateBody(profileSchema), updateProfile);
router.post(
  '/auth/change-password',
  authenticate,
  validateBody(changePasswordSchema),
  changePassword
);

export default router;
