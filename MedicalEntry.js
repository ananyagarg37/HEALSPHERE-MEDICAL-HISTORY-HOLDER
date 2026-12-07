import mongoose from 'mongoose';
import { decryptJSON, decryptText, encryptJSON, encryptText } from '../utils/cryptovault.js';

export const MEDICAL_CATEGORIES = ['allergy', 'history', 'medication', 'report'];

const medicalEntrySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: { type: String, enum: MEDICAL_CATEGORIES, required: true, index: true },
    status: { type: String, enum: ['active', 'ongoing', 'resolved'], default: 'active' },
    recordDate: { type: Date, default: Date.now },
    encryptedTitle: { type: String, required: true },
    encryptedDetails: { type: String, default: '' },
  },
  { timestamps: true }
);

medicalEntrySchema.methods.setClinicalData = function setClinicalData({ title, details }) {
  this.encryptedTitle = encryptText(title);
  this.encryptedDetails = encryptJSON(details);
};

medicalEntrySchema.methods.toDecryptedJSON = function toDecryptedJSON({ includePrivateNotes = true } = {}) {
  const details = decryptJSON(this.encryptedDetails, {});
  const sanitizedDetails = { ...details };
  if (!includePrivateNotes) {
    delete sanitizedDetails.privateNotes;
  }

  return {
    id: this._id.toString(),
    userId: this.userId.toString(),
    category: this.category,
    status: this.status,
    recordDate: this.recordDate,
    title: decryptText(this.encryptedTitle),
    details: sanitizedDetails,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const MedicalEntry = mongoose.model('MedicalEntry', medicalEntrySchema);