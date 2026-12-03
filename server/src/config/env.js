import 'dotenv/config';

const port = Number(process.env.PORT || 4000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

const clientOrigins = (process.env.CLIENT_URLS || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const jwtSecret = process.env.JWT_SECRET?.trim() || '';
if (jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be configured with at least 32 characters.');
}

const smtpPort = Number(process.env.SMTP_PORT || 587);
if (!Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535) {
  throw new Error('SMTP_PORT must be an integer between 1 and 65535.');
}

const smtpSecureValue = process.env.SMTP_SECURE?.trim().toLowerCase();
if (smtpSecureValue && !['true', 'false'].includes(smtpSecureValue)) {
  throw new Error('SMTP_SECURE must be either true or false.');
}

function positiveInteger(name, defaultValue, maximum) {
  const value = Number(process.env[name] || defaultValue);
  if (!Number.isInteger(value) || value < 1 || value > maximum) {
    throw new Error(`${name} must be an integer between 1 and ${maximum}.`);
  }
  return value;
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port,
  mongoUri: process.env.MONGODB_URI?.trim() || '',
  clientOrigins,
  jwtSecret,
  adminEmail: (process.env.ADMIN_EMAIL || 'vuongchiminh866@gmail.com').trim().toLowerCase(),
  adminInitialPassword: process.env.ADMIN_INITIAL_PASSWORD || '',
  smtpHost: process.env.SMTP_HOST?.trim() || '',
  smtpPort,
  smtpSecure: smtpSecureValue === 'true',
  smtpUser: process.env.SMTP_USER?.trim() || '',
  smtpPass: process.env.SMTP_PASS?.trim() || '',
  smtpFrom: process.env.SMTP_FROM?.trim() || '',
  googleClientId: process.env.GOOGLE_CLIENT_ID?.trim() || '',
  otpTtlMinutes: positiveInteger('OTP_TTL_MINUTES', 5, 60),
  otpResendCooldownSeconds: positiveInteger('OTP_RESEND_COOLDOWN_SECONDS', 60, 3600),
  otpMaxAttempts: positiveInteger('OTP_MAX_ATTEMPTS', 5, 10),
};
