import mongoose from 'mongoose';
import { MEDICAL_CATEGORIES } from './MedicalEntry.js';

const shareTokenSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    token: { type: String, required: true, unique: true, index: true },
    recipientName: { type: String, required: true, trim: true, maxlength: 120 },
    purpose: { type: String, default: 'Medical Consultation', trim: true, maxlength: 160 },
    allowedCategories: { type: [String], enum: MEDICAL_CATEGORIES, required: true },
    selectedEntryIds: { type: [mongoose.Schema.Types.ObjectId], default: [] },
    includeBasicProfile: { type: Boolean, default: true },
    durationMinutes: { type: Number, required: true, min: 1, max: 43200 },
    expiresAt: { type: Date, required: true, index: true },
    revoked: { type: Boolean, default: false, index: true },
    revokedAt: { type: Date, default: null },
    accessCount: { type: Number, default: 0 },
    lastAccessedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

shareTokenSchema.methods.computeStatus = function computeStatus() {
  if (this.revoked) return 'revoked';
  if (Date.now() > new Date(this.expiresAt).getTime()) return 'expired';
  return 'active';
};

shareTokenSchema.methods.toOwnerJSON = function toOwnerJSON() {
  const status = this.computeStatus();
  const remainingMs = Math.max(0, new Date(this.expiresAt).getTime() - Date.now());
  return {
    id: this._id.toString(),
    token: this.token,
    recipientName: this.recipientName,
    purpose: this.purpose,
    allowedCategories: this.allowedCategories,
    selectedEntryIds: (this.selectedEntryIds || []).map((id) => id.toString()),
    includeBasicProfile: this.includeBasicProfile,
    durationMinutes: this.durationMinutes,
    expiresAt: this.expiresAt,
    revoked: this.revoked,
    revokedAt: this.revokedAt,
    accessCount: this.accessCount,
    lastAccessedAt: this.lastAccessedAt,
    status,
    remainingMs: status === 'active' ? remainingMs : 0,
    createdAt: this.createdAt,
  };
};

export const ShareToken = mongoose.model('ShareToken', shareTokenSchema);