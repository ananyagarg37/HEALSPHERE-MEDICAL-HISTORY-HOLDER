import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { User } from '../models/user.js';
import { MEDICAL_CATEGORIES, MedicalEntry } from '../models/MedicalEntry.js';
import { ShareToken } from '../models/ShareToken.js';
import {
  decryptJSON,
  decryptText,
  encryptJSON,
  encryptText,
  generateShareToken,
} from '../utils/cryptovault.js';
import { isMongoConnected } from '../config/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_VAULT_PATH = path.resolve(__dirname, '../../data/healsphere-vault.json');

function readLocalStore() {
  if (!fs.existsSync(LOCAL_VAULT_PATH)) {
    return { users: [], entries: [], shares: [] };
  }
  try {
    return JSON.parse(fs.readFileSync(LOCAL_VAULT_PATH, 'utf8'));
  } catch {
    return { users: [], entries: [], shares: [] };
  }
}

function writeLocalStore(data) {
  fs.mkdirSync(path.dirname(LOCAL_VAULT_PATH), { recursive: true });
  fs.writeFileSync(LOCAL_VAULT_PATH, JSON.stringify(data, null, 2), 'utf8');
}

function newLocalId() {
  return crypto.randomBytes(12).toString('hex');
}

function localUserToSafeProfile(u) {
  const conf = decryptJSON(u.encryptedConfidential, {
    phone: '',
    address: '',
    insuranceProvider: '',
    insuranceId: '',
    emergencyContact: { name: '', relation: '', phone: '' },
  });
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    isDemoAccount: Boolean(u.isDemoAccount),
    bloodGroup: u.bloodGroup || 'O+',
    dateOfBirth: u.dateOfBirth || '',
    gender: u.gender || '',
    heightCm: u.heightCm || '',
    weightKg: u.weightKg || '',
    primaryPhysician: u.primaryPhysician || '',
    phone: conf.phone || '',
    address: conf.address || '',
    insuranceProvider: conf.insuranceProvider || '',
    insuranceId: conf.insuranceId || '',
    emergencyContact: conf.emergencyContact || { name: '', relation: '', phone: '' },
    createdAt: u.createdAt,
  };
}

function localEntryToJSON(e, { includePrivateNotes = true } = {}) {
  const details = decryptJSON(e.encryptedDetails, {});
  const sanitized = { ...details };
  if (!includePrivateNotes) delete sanitized.privateNotes;

  return {
    id: e.id,
    userId: e.userId,
    category: e.category,
    status: e.status,
    recordDate: e.recordDate,
    title: decryptText(e.encryptedTitle),
    details: sanitized,
    createdAt: e.createdAt,
    updatedAt: e.updatedAt,
  };
}

function computeShareStatus(s) {
  if (s.revoked) return 'revoked';
  if (Date.now() > new Date(s.expiresAt).getTime()) return 'expired';
  return 'active';
}

function localShareToOwnerJSON(s) {
  const status = computeShareStatus(s);
  const remainingMs = Math.max(0, new Date(s.expiresAt).getTime() - Date.now());
  return {
    id: s.id,
    token: s.token,
    recipientName: s.recipientName,
    purpose: s.purpose,
    allowedCategories: s.allowedCategories,
    selectedEntryIds: s.selectedEntryIds || [],
    includeBasicProfile: Boolean(s.includeBasicProfile),
    durationMinutes: s.durationMinutes,
    expiresAt: s.expiresAt,
    revoked: Boolean(s.revoked),
    revokedAt: s.revokedAt || null,
    accessCount: s.accessCount || 0,
    lastAccessedAt: s.lastAccessedAt || null,
    status,
    remainingMs: status === 'active' ? remainingMs : 0,
    createdAt: s.createdAt,
  };
}

// --- USER OPERATIONS ---
export async function findUserByEmail(email) {
  const normalized = String(email).trim().toLowerCase();
  if (isMongoConnected()) {
    const doc = await User.findOne({ email: normalized });
    if (!doc) return null;
    return { id: doc._id.toString(), passwordHash: doc.passwordHash, profile: doc.toSafeProfile() };
  }
  const store = readLocalStore();
  const u = store.users.find((item) => item.email === normalized);
  return u ? { id: u.id, passwordHash: u.passwordHash, profile: localUserToSafeProfile(u) } : null;
}

export async function findUserById(userId) {
  if (isMongoConnected()) {
    const doc = await User.findById(userId);
    return doc ? doc.toSafeProfile() : null;
  }
  const store = readLocalStore();
  const u = store.users.find((item) => item.id === userId);
  return u ? localUserToSafeProfile(u) : null;
}

export async function createUser({
  name,
  email,
  passwordHash,
  isDemoAccount = false,
  bloodGroup = 'O+',
  dateOfBirth = '',
  gender = '',
  heightCm = '',
  weightKg = '',
  primaryPhysician = '',
  confidential = {},
}) {
  const normalized = String(email).trim().toLowerCase();
  if (isMongoConnected()) {
    const doc = new User({
      name: String(name).trim(),
      email: normalized,
      passwordHash,
      isDemoAccount,
      bloodGroup,
      dateOfBirth,
      gender,
      heightCm,
      weightKg,
      primaryPhysician,
    });
    doc.setConfidential(confidential);
    await doc.save();
    return doc.toSafeProfile();
  }

  const store = readLocalStore();
  const userObj = {
    id: newLocalId(),
    name: String(name).trim(),
    email: normalized,
    passwordHash,
    isDemoAccount,
    bloodGroup,
    dateOfBirth,
    gender,
    heightCm,
    weightKg,
    primaryPhysician,
    encryptedConfidential: encryptJSON(confidential),
    createdAt: new Date().toISOString(),
  };
  store.users.push(userObj);
  writeLocalStore(store);
  return localUserToSafeProfile(userObj);
}

export async function updateUserProfile(userId, updates) {
  if (isMongoConnected()) {
    const user = await User.findById(userId);
    if (!user) return null;
    const fields = ['name', 'bloodGroup', 'dateOfBirth', 'gender', 'heightCm', 'weightKg', 'primaryPhysician'];
    for (const f of fields) {
      if (updates[f] !== undefined) {
        if (f === 'name' && !String(updates[f]).trim()) continue;
        user[f] = String(updates[f]).trim();
      }
    }
    const existingConf = user.getConfidential();
    user.setConfidential({
      phone: updates.phone !== undefined ? updates.phone : existingConf.phone,
      address: updates.address !== undefined ? updates.address : existingConf.address,
      insuranceProvider:
        updates.insuranceProvider !== undefined ? updates.insuranceProvider : existingConf.insuranceProvider,
      insuranceId: updates.insuranceId !== undefined ? updates.insuranceId : existingConf.insuranceId,
      emergencyContact:
        updates.emergencyContact !== undefined ? updates.emergencyContact : existingConf.emergencyContact,
    });
    await user.save();
    return user.toSafeProfile();
  }

  const store = readLocalStore();
  const idx = store.users.findIndex((u) => u.id === userId);
  if (idx === -1) return null;
  const user = store.users[idx];
  const fields = ['name', 'bloodGroup', 'dateOfBirth', 'gender', 'heightCm', 'weightKg', 'primaryPhysician'];
  for (const f of fields) {
    if (updates[f] !== undefined) {
      if (f === 'name' && !String(updates[f]).trim()) continue;
      user[f] = String(updates[f]).trim();
    }
  }
  const existingConf = decryptJSON(user.encryptedConfidential, {});
  user.encryptedConfidential = encryptJSON({
    phone: updates.phone !== undefined ? updates.phone : existingConf.phone || '',
    address: updates.address !== undefined ? updates.address : existingConf.address || '',
    insuranceProvider:
      updates.insuranceProvider !== undefined ? updates.insuranceProvider : existingConf.insuranceProvider || '',
    insuranceId: updates.insuranceId !== undefined ? updates.insuranceId : existingConf.insuranceId || '',
    emergencyContact:
      updates.emergencyContact !== undefined
        ? updates.emergencyContact
        : existingConf.emergencyContact || { name: '', relation: '', phone: '' },
  });
  store.users[idx] = user;
  writeLocalStore(store);
  return localUserToSafeProfile(user);
}

// --- MEDICAL ENTRY OPERATIONS ---
export async function listEntriesForUser(userId, { category = '', search = '' } = {}) {
  let allEntries;
  if (isMongoConnected()) {
    const docs = await MedicalEntry.find({ userId }).sort({ recordDate: -1, createdAt: -1 });
    allEntries = docs.map((d) => d.toDecryptedJSON({ includePrivateNotes: true }));
  } else {
    const store = readLocalStore();
    allEntries = store.entries
      .filter((e) => e.userId === userId)
      .sort((a, b) => new Date(b.recordDate) - new Date(a.recordDate))
      .map((e) => localEntryToJSON(e, { includePrivateNotes: true }));
  }

  const counts = { total: allEntries.length, allergy: 0, history: 0, medication: 0, report: 0 };
  for (const item of allEntries) {
    if (counts[item.category] !== undefined) counts[item.category] += 1;
  }

  let filtered = allEntries;
  if (category && MEDICAL_CATEGORIES.includes(category)) {
    filtered = filtered.filter((e) => e.category === category);
  }
  if (search && String(search).trim()) {
    const q = String(search).trim().toLowerCase();
    filtered = filtered.filter((item) =>
      [
        item.title,
        item.status,
        item.details?.description,
        item.details?.reaction,
        item.details?.dosage,
        item.details?.facilityName,
        item.details?.diagnosedBy,
        item.details?.prescribedBy,
        item.details?.reportSummary,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }
  return { entries: filtered, counts };
}

export async function createEntryForUser(userId, { category, title, status, recordDate, details }) {
  if (isMongoConnected()) {
    const entry = new MedicalEntry({
      userId,
      category,
      status: ['active', 'ongoing', 'resolved'].includes(status) ? status : 'active',
      recordDate: recordDate ? new Date(recordDate) : new Date(),
    });
    entry.setClinicalData({ title: String(title).trim(), details: details || {} });
    await entry.save();
    return entry.toDecryptedJSON({ includePrivateNotes: true });
  }

  const store = readLocalStore();
  const now = new Date().toISOString();
  const record = {
    id: newLocalId(),
    userId,
    category,
    status: ['active', 'ongoing', 'resolved'].includes(status) ? status : 'active',
    recordDate: recordDate ? new Date(recordDate).toISOString() : now,
    encryptedTitle: encryptText(String(title).trim()),
    encryptedDetails: encryptJSON(details || {}),
    createdAt: now,
    updatedAt: now,
  };
  store.entries.push(record);
  writeLocalStore(store);
  return localEntryToJSON(record, { includePrivateNotes: true });
}

export async function updateEntryForUser(userId, entryId, updates) {
  if (isMongoConnected()) {
    const entry = await MedicalEntry.findOne({ _id: entryId, userId });
    if (!entry) return null;
    const current = entry.toDecryptedJSON({ includePrivateNotes: true });
    if (updates.category && MEDICAL_CATEGORIES.includes(updates.category)) entry.category = updates.category;
    if (updates.status && ['active', 'ongoing', 'resolved'].includes(updates.status)) entry.status = updates.status;
    if (updates.recordDate) entry.recordDate = new Date(updates.recordDate);
    entry.setClinicalData({
      title: updates.title !== undefined && String(updates.title).trim() ? String(updates.title).trim() : current.title,
      details: updates.details && typeof updates.details === 'object' ? updates.details : current.details,
    });
    await entry.save();
    return entry.toDecryptedJSON({ includePrivateNotes: true });
  }

  const store = readLocalStore();
  const idx = store.entries.findIndex((e) => e.id === entryId && e.userId === userId);
  if (idx === -1) return null;
  const entry = store.entries[idx];
  const current = localEntryToJSON(entry, { includePrivateNotes: true });
  if (updates.category && MEDICAL_CATEGORIES.includes(updates.category)) entry.category = updates.category;
  if (updates.status && ['active', 'ongoing', 'resolved'].includes(updates.status)) entry.status = updates.status;
  if (updates.recordDate) entry.recordDate = new Date(updates.recordDate).toISOString();
  entry.encryptedTitle = encryptText(
    updates.title !== undefined && String(updates.title).trim() ? String(updates.title).trim() : current.title
  );
  entry.encryptedDetails = encryptJSON(
    updates.details && typeof updates.details === 'object' ? updates.details : current.details
  );
  entry.updatedAt = new Date().toISOString();
  store.entries[idx] = entry;
  writeLocalStore(store);
  return localEntryToJSON(entry, { includePrivateNotes: true });
}

export async function deleteEntryForUser(userId, entryId) {
  if (isMongoConnected()) {
    const deleted = await MedicalEntry.findOneAndDelete({ _id: entryId, userId });
    return Boolean(deleted);
  }
  const store = readLocalStore();
  const before = store.entries.length;
  store.entries = store.entries.filter((e) => !(e.id === entryId && e.userId === userId));
  if (store.entries.length === before) return false;
  writeLocalStore(store);
  return true;
}

// --- QR SHARE TOKEN OPERATIONS ---
export async function listSharesForUser(userId) {
  let shares;
  if (isMongoConnected()) {
    const docs = await ShareToken.find({ userId }).sort({ createdAt: -1 });
    shares = docs.map((d) => d.toOwnerJSON());
  } else {
    const store = readLocalStore();
    shares = store.shares
      .filter((s) => s.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(localShareToOwnerJSON);
  }

  const summary = {
    total: shares.length,
    active: shares.filter((s) => s.status === 'active').length,
    revoked: shares.filter((s) => s.status === 'revoked').length,
    expired: shares.filter((s) => s.status === 'expired').length,
  };
  return { shares, summary };
}

export async function createShareForUser(userId, payload) {
  const {
    recipientName,
    purpose,
    allowedCategories,
    selectedEntryIds = [],
    includeBasicProfile = true,
    durationMinutes,
    expiresAt: explicitExpiresAt,
    revoked = false,
    revokedAt = null,
    accessCount = 0,
    lastAccessedAt = null,
  } = payload;

  const expiresAt = explicitExpiresAt
    ? new Date(explicitExpiresAt)
    : new Date(Date.now() + Number(durationMinutes) * 60 * 1000);

  if (isMongoConnected()) {
    let verifiedEntryIds = [];
    if (Array.isArray(selectedEntryIds) && selectedEntryIds.length > 0) {
      const owned = await MedicalEntry.find({
        _id: { $in: selectedEntryIds },
        userId,
        category: { $in: allowedCategories },
      }).select('_id');
      verifiedEntryIds = owned.map((o) => o._id);
    }

    const doc = await ShareToken.create({
      userId,
      token: generateShareToken(),
      recipientName: String(recipientName).trim(),
      purpose: purpose ? String(purpose).trim() : 'Medical Consultation',
      allowedCategories,
      selectedEntryIds: verifiedEntryIds,
      includeBasicProfile: includeBasicProfile !== false,
      durationMinutes: Number(durationMinutes),
      expiresAt,
      revoked,
      revokedAt,
      accessCount,
      lastAccessedAt,
    });
    return doc.toOwnerJSON();
  }

  const store = readLocalStore();
  let verifiedEntryIds = [];
  if (Array.isArray(selectedEntryIds) && selectedEntryIds.length > 0) {
    verifiedEntryIds = store.entries
      .filter(
        (e) => e.userId === userId && allowedCategories.includes(e.category) && selectedEntryIds.includes(e.id)
      )
      .map((e) => e.id);
  }

  const record = {
    id: newLocalId(),
    userId,
    token: generateShareToken(),
    recipientName: String(recipientName).trim(),
    purpose: purpose ? String(purpose).trim() : 'Medical Consultation',
    allowedCategories,
    selectedEntryIds: verifiedEntryIds,
    includeBasicProfile: includeBasicProfile !== false,
    durationMinutes: Number(durationMinutes),
    expiresAt: expiresAt.toISOString(),
    revoked,
    revokedAt: revokedAt ? new Date(revokedAt).toISOString() : null,
    accessCount,
    lastAccessedAt: lastAccessedAt ? new Date(lastAccessedAt).toISOString() : null,
    createdAt: new Date().toISOString(),
  };
  store.shares.push(record);
  writeLocalStore(store);
  return localShareToOwnerJSON(record);
}

export async function revokeShareForUser(userId, shareId) {
  if (isMongoConnected()) {
    const share = await ShareToken.findOne({ _id: shareId, userId });
    if (!share) return null;
    if (!share.revoked) {
      share.revoked = true;
      share.revokedAt = new Date();
      await share.save();
    }
    return share.toOwnerJSON();
  }

  const store = readLocalStore();
  const idx = store.shares.findIndex((s) => s.id === shareId && s.userId === userId);
  if (idx === -1) return null;
  if (!store.shares[idx].revoked) {
    store.shares[idx].revoked = true;
    store.shares[idx].revokedAt = new Date().toISOString();
    writeLocalStore(store);
  }
  return localShareToOwnerJSON(store.shares[idx]);
}

export async function revokeAllSharesForUser(userId) {
  if (isMongoConnected()) {
    const result = await ShareToken.updateMany(
      { userId, revoked: false, expiresAt: { $gt: new Date() } },
      { $set: { revoked: true, revokedAt: new Date() } }
    );
    return result.modifiedCount || 0;
  }

  const store = readLocalStore();
  const now = Date.now();
  let modified = 0;
  store.shares = store.shares.map((s) => {
    if (s.userId === userId && !s.revoked && new Date(s.expiresAt).getTime() > now) {
      modified += 1;
      return { ...s, revoked: true, revokedAt: new Date().toISOString() };
    }
    return s;
  });
  writeLocalStore(store);
  return modified;
}

export async function resolvePublicShareToken(token) {
  if (isMongoConnected()) {
    const share = await ShareToken.findOne({ token });
    if (!share) return { errorStatus: 404, code: 'NOT_FOUND', error: 'This HealSphere QR pass does not exist or was deleted.' };
    if (share.revoked) {
      return {
        errorStatus: 403,
        code: 'REVOKED',
        error: 'Access Revoked — The patient has revoked this QR pass.',
        revokedAt: share.revokedAt,
        recipientName: share.recipientName,
      };
    }
    if (Date.now() > new Date(share.expiresAt).getTime()) {
      return {
        errorStatus: 410,
        code: 'EXPIRED',
        error: 'Access Expired — This time-limited QR pass has expired.',
        expiresAt: share.expiresAt,
        recipientName: share.recipientName,
      };
    }

    const patient = await User.findById(share.userId);
    if (!patient) return { errorStatus: 404, code: 'NOT_FOUND', error: 'Associated patient record no longer exists.' };

    share.accessCount += 1;
    share.lastAccessedAt = new Date();
    await share.save();

    const query = { userId: share.userId, category: { $in: share.allowedCategories } };
    if (share.selectedEntryIds && share.selectedEntryIds.length > 0) query._id = { $in: share.selectedEntryIds };
    const entryDocs = await MedicalEntry.find(query).sort({ category: 1, recordDate: -1 });
    const entries = entryDocs.map((d) => d.toDecryptedJSON({ includePrivateNotes: false }));

    const safeProfile = patient.toSafeProfile();
    const sharedPatient = share.includeBasicProfile
      ? {
          name: safeProfile.name,
          bloodGroup: safeProfile.bloodGroup,
          dateOfBirth: safeProfile.dateOfBirth,
          gender: safeProfile.gender,
          primaryPhysician: safeProfile.primaryPhysician,
          emergencyContact: safeProfile.emergencyContact,
        }
      : { name: 'Confidential Patient', bloodGroup: safeProfile.bloodGroup };

    return {
      share: {
        recipientName: share.recipientName,
        purpose: share.purpose,
        allowedCategories: share.allowedCategories,
        includeBasicProfile: share.includeBasicProfile,
        expiresAt: share.expiresAt,
        accessCount: share.accessCount,
      },
      patient: sharedPatient,
      entries,
    };
  }

  const store = readLocalStore();
  const idx = store.shares.findIndex((s) => s.token === token);
  if (idx === -1) return { errorStatus: 404, code: 'NOT_FOUND', error: 'This HealSphere QR pass does not exist or was deleted.' };
  const share = store.shares[idx];
  if (share.revoked) {
    return {
      errorStatus: 403,
      code: 'REVOKED',
      error: 'Access Revoked — The patient has revoked this QR pass.',
      revokedAt: share.revokedAt,
      recipientName: share.recipientName,
    };
  }
  if (Date.now() > new Date(share.expiresAt).getTime()) {
    return {
      errorStatus: 410,
      code: 'EXPIRED',
      error: 'Access Expired — This time-limited QR pass has expired.',
      expiresAt: share.expiresAt,
      recipientName: share.recipientName,
    };
  }

  const patient = store.users.find((u) => u.id === share.userId);
  if (!patient) return { errorStatus: 404, code: 'NOT_FOUND', error: 'Associated patient record no longer exists.' };

  share.accessCount = (share.accessCount || 0) + 1;
  share.lastAccessedAt = new Date().toISOString();
  store.shares[idx] = share;
  writeLocalStore(store);

  const selectedSet =
    share.selectedEntryIds && share.selectedEntryIds.length > 0 ? new Set(share.selectedEntryIds) : null;

  const entries = store.entries
    .filter(
      (e) =>
        e.userId === share.userId &&
        share.allowedCategories.includes(e.category) &&
        (!selectedSet || selectedSet.has(e.id))
    )
    .sort((a, b) => new Date(b.recordDate) - new Date(a.recordDate))
    .map((e) => localEntryToJSON(e, { includePrivateNotes: false }));

  const safeProfile = localUserToSafeProfile(patient);
  const sharedPatient = share.includeBasicProfile
    ? {
        name: safeProfile.name,
        bloodGroup: safeProfile.bloodGroup,
        dateOfBirth: safeProfile.dateOfBirth,
        gender: safeProfile.gender,
        primaryPhysician: safeProfile.primaryPhysician,
        emergencyContact: safeProfile.emergencyContact,
      }
    : { name: 'Confidential Patient', bloodGroup: safeProfile.bloodGroup };

  return {
    share: {
      recipientName: share.recipientName,
      purpose: share.purpose,
      allowedCategories: share.allowedCategories,
      includeBasicProfile: share.includeBasicProfile,
      expiresAt: share.expiresAt,
      accessCount: share.accessCount,
    },
    patient: sharedPatient,
    entries,
  };
}