import { z } from 'zod';

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, 'Email is too long.')
  .email('Enter a valid email address.');

const fullNameSchema = z
  .string()
  .trim()
  .min(2, 'Name must be at least 2 characters.')
  .max(80, 'Name must be no more than 80 characters.')
  .refine((value) => !/[\u0000-\u001f\u007f]/.test(value), 'Name contains invalid characters.');

const loginIdentifierSchema = emailSchema;

export const passwordSchema = z
  .string()
  .min(12, 'Password must be at least 12 characters.')
  .max(128, 'Password must be no more than 128 characters.')
  .regex(/[a-z]/, 'Password must include a lowercase letter.')
  .regex(/[A-Z]/, 'Password must include an uppercase letter.')
  .regex(/[0-9]/, 'Password must include a number.')
  .regex(/[^A-Za-z0-9\s]/, 'Password must include a symbol.')
  .regex(/^\S+$/, 'Password cannot contain spaces.');

export const registerSchema = z
  .object({
    fullName: fullNameSchema,
    email: emailSchema,
    password: passwordSchema,
  })
  .strict();

export const emailRequestSchema = z
  .object({
    email: emailSchema,
  })
  .strict();

export const emailOtpSchema = z
  .object({
    email: emailSchema,
    code: z.string().regex(/^\d{6}$/, 'Nhập mã OTP gồm 6 chữ số.'),
  })
  .strict();

export const resetPasswordSchema = z
  .object({
    email: emailSchema,
    code: z.string().regex(/^\d{6}$/, 'Nhập mã OTP gồm 6 chữ số.'),
    newPassword: passwordSchema,
  })
  .strict();

export const loginSchema = z
  .object({
    identifier: loginIdentifierSchema,
    password: z.string().min(1, 'Enter your password.').max(128, 'Password is too long.'),
    rememberMe: z.boolean().default(false),
  })
  .strict();

export const googleLoginSchema = z
  .object({
    credential: z.string().min(1).max(4096),
    rememberMe: z.boolean().default(false),
  })
  .strict();

export const profileSchema = z
  .object({
    fullName: fullNameSchema.optional(),
    loginIdentifier: emailSchema.optional(),
    currentPassword: z
      .string()
      .min(1, 'Vui lòng nhập mật khẩu hiện tại.')
      .max(128, 'Mật khẩu không được vượt quá 128 ký tự.')
      .optional(),
    avatar: z
      .string()
      .max(2_000_000)
      .refine(
        (value) =>
          value === '' ||
          /^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/.test(value),
        'Avatar must be a supported image upload.'
      )
      .optional(),
    bio: z.string().trim().max(160).optional(),
    statusEmoji: z.string().max(8).optional(),
    statusText: z.string().trim().max(80).optional(),
    presence: z.enum(['online', 'busy', 'away']).optional(),
  })
  .strict()
  .refine(
    ({ loginIdentifier, currentPassword }) =>
      (loginIdentifier === undefined) === (currentPassword === undefined),
    {
      message: 'Cần nhập mật khẩu hiện tại để đổi email đăng nhập.',
      path: ['currentPassword'],
    }
  )
  .refine((value) => Object.keys(value).length > 0, 'At least one profile field is required.');

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1).max(128),
    newPassword: passwordSchema,
  })
  .strict();
