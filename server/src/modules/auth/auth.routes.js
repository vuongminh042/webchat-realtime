import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import {
  changePassword,
  currentUser,
  forgotPassword,
  googleLogin,
  login,
  logout,
  register,
  resendRegistrationCode,
  resetPassword,
  updateProfile,
  verifyRegistration,
} from './auth.controller.js';
import { authenticate, optionallyAuthenticate } from './auth.middleware.js';
import {
  changePasswordSchema,
  emailOtpSchema,
  emailRequestSchema,
  googleLoginSchema,
  loginSchema,
  profileSchema,
  registerSchema,
  resetPasswordSchema,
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
const otpRequestRateLimit = createAuthRateLimit(5);
const otpVerifyRateLimit = createAuthRateLimit(10);
const googleLoginRateLimit = createAuthRateLimit(20);

router.post('/auth/register', registerRateLimit, validateBody(registerSchema), register);
router.post(
  '/auth/google',
  googleLoginRateLimit,
  validateBody(googleLoginSchema),
  googleLogin
);
router.post(
  '/auth/register/verify',
  otpVerifyRateLimit,
  validateBody(emailOtpSchema),
  verifyRegistration
);
router.post(
  '/auth/register/resend',
  otpRequestRateLimit,
  validateBody(emailRequestSchema),
  resendRegistrationCode
);
router.post(
  '/auth/forgot-password',
  otpRequestRateLimit,
  validateBody(emailRequestSchema),
  forgotPassword
);
router.post(
  '/auth/reset-password',
  otpVerifyRateLimit,
  validateBody(resetPasswordSchema),
  resetPassword
);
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
