import mongoose from 'mongoose';
import AppError from '../utils/app-error.js';

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, trim: true, lowercase: true, maxlength: 254 },
    phone: { type: String, trim: true, maxlength: 16 },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user', required: true },
    status: { type: String, enum: ['active', 'suspended'], default: 'active', required: true },
    isSystemAdmin: { type: Boolean, default: false, immutable: true },
    tokenVersion: { type: Number, default: 0, select: false },
    avatar: { type: String, default: '', maxlength: 2_000_000 },
    bio: { type: String, default: '', maxlength: 160 },
    statusEmoji: { type: String, default: '', maxlength: 8 },
    statusText: { type: String, default: '', maxlength: 80 },
    presence: {
      type: String,
      enum: ['online', 'busy', 'away'],
      default: 'online',
    },
    passwordUpdatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true, versionKey: false }
);

userSchema.index(
  { email: 1 },
  { unique: true, partialFilterExpression: { email: { $type: 'string' } } }
);
userSchema.index(
  { phone: 1 },
  { unique: true, partialFilterExpression: { phone: { $type: 'string' } } }
);

userSchema.pre('findOneAndDelete', async function () {
  const protectedUser = await this.model.findOne(this.getFilter()).select('isSystemAdmin').lean();
  if (protectedUser?.isSystemAdmin) {
    throw new AppError(403, 'The system administrator account cannot be deleted.');
  }
});

userSchema.pre('deleteOne', { document: true, query: false }, async function () {
  if (this.isSystemAdmin) {
    throw new AppError(403, 'The system administrator account cannot be deleted.');
  }
});

userSchema.pre('deleteOne', { document: false, query: true }, async function () {
  const protectedUser = await this.model.findOne(this.getFilter()).select('isSystemAdmin').lean();
  if (protectedUser?.isSystemAdmin) {
    throw new AppError(403, 'The system administrator account cannot be deleted.');
  }
});

userSchema.pre('deleteMany', async function () {
  const protectedUser = await this.model
    .findOne({ ...this.getFilter(), isSystemAdmin: true })
    .select('_id')
    .lean();
  if (protectedUser) {
    throw new AppError(403, 'A delete operation cannot include the system administrator account.');
  }
});

export const User = mongoose.models.User || mongoose.model('User', userSchema);
