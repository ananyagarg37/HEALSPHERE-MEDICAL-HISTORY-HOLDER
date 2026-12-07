import mongoose from 'mongoose';
import { decryptJSON, encryptJSON } from '../utils/cryptovault.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    isDemoAccount: { type: Boolean, default: false },
    bloodGroup: { type: String, default: 'O+', trim: true },
    dateOfBirth: { type: String, default: '' },
    gender: { type: String, default: '' },
    heightCm: { type: String, default: '' },
    weightKg: { type: String, default: '' },
    primaryPhysician: { type: String, default: '' },
    encryptedConfidential: { type: String, default: '' },
  },
  { timestamps: true }
);

userSchema.methods.setConfidential = function setConfidential(details) {
  this.encryptedConfidential = encryptJSON(details);
};

userSchema.methods.getConfidential = function getConfidential() {
  return decryptJSON(this.encryptedConfidential, {
    phone: '',
    address: '',
    insuranceProvider: '',
    insuranceId: '',
    emergencyContact: { name: '', relation: '', phone: '' },
  });
};

userSchema.methods.toSafeProfile = function toSafeProfile() {
  const confidential = this.getConfidential();
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    isDemoAccount: this.isDemoAccount,
    bloodGroup: this.bloodGroup,
    dateOfBirth: this.dateOfBirth,
    gender: this.gender,
    heightCm: this.heightCm,
    weightKg: this.weightKg,
    primaryPhysician: this.primaryPhysician,
    phone: confidential.phone || '',
    address: confidential.address || '',
    insuranceProvider: confidential.insuranceProvider || '',
    insuranceId: confidential.insuranceId || '',
    emergencyContact: confidential.emergencyContact || { name: '', relation: '', phone: '' },
    createdAt: this.createdAt,
  };
};

export const User = mongoose.model('User', userSchema);