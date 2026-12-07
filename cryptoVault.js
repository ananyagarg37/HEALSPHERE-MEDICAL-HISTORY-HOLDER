import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12; // 96-bit random IV (NIST standard for AES-GCM)

function getMasterKey() {
  const hexKey = process.env.DATA_ENCRYPTION_KEY || '';
  if (/^[0-9a-fA-F]{64}$/.test(hexKey)) {
    return Buffer.from(hexKey, 'hex');
  }
  return crypto
    .createHash('sha256')
    .update(process.env.JWT_SECRET || 'healsphere-local-dev-key')
    .digest();
}

export function encryptText(plainText) {
  if (plainText === undefined || plainText === null || plainText === '') {
    return '';
  }
  const key = getMasterKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  const encrypted = Buffer.concat([
    cipher.update(String(plainText), 'utf8'),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return `${iv.toString('base64')}:${authTag.toString('base64')}:${encrypted.toString('base64')}`;
}

export function decryptText(payload) {
  if (!payload || typeof payload !== 'string') return '';
  const parts = payload.split(':');
  if (parts.length !== 3) return payload;

  try {
    const [ivB64, tagB64, dataB64] = parts;
    const decipher = crypto.createDecipheriv(
      ALGORITHM,
      getMasterKey(),
      Buffer.from(ivB64, 'base64')
    );
    decipher.setAuthTag(Buffer.from(tagB64, 'base64'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataB64, 'base64')),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  } catch {
    return '[Encrypted data unavailable — check DATA_ENCRYPTION_KEY]';
  }
}

export function encryptJSON(obj) {
  return encryptText(JSON.stringify(obj ?? {}));
}

export function decryptJSON(payload, fallback = {}) {
  const plain = decryptText(payload);
  if (!plain) return fallback;
  try {
    return JSON.parse(plain);
  } catch {
    return fallback;
  }
}

export function generateShareToken() {
  return crypto.randomBytes(24).toString('base64url');
}