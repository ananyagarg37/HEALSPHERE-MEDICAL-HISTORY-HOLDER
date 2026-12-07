import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let memoryServer = null;
const dbStatus = {
  connected: false,
  mode: 'disconnected', // 'atlas' | 'local-memory' | 'local-encrypted-file'
  host: '',
  mongoActive: false,
};

export function getDbStatus() {
  return { ...dbStatus };
}

export function isMongoConnected() {
  return dbStatus.mongoActive;
}

export async function connectDatabase() {
  const atlasUri = (process.env.MONGODB_URI || '').trim();

  if (atlasUri) {
    await mongoose.connect(atlasUri, { serverSelectionTimeoutMS: 8000 });
    dbStatus.connected = true;
    dbStatus.mongoActive = true;
    dbStatus.mode = atlasUri.includes('mongodb+srv') ? 'atlas' : 'mongodb-uri';
    dbStatus.host = mongoose.connection.host;
    console.log(`[HealSphere DB] Connected to MongoDB (${dbStatus.mode}) at ${dbStatus.host}`);
    return;
  }

  try {
    console.log('[HealSphere DB] MONGODB_URI empty — checking local MongoDB sandbox...');
    memoryServer = await MongoMemoryServer.create({
      instance: { dbName: 'healsphere' },
    });
    await mongoose.connect(memoryServer.getUri());
    dbStatus.connected = true;
    dbStatus.mongoActive = true;
    dbStatus.mode = 'local-memory';
    dbStatus.host = '127.0.0.1 (MongoDB Sandbox)';
    console.log('[HealSphere DB] Local MongoDB sandbox ready.');
  } catch (err) {
    console.warn(
      `[HealSphere DB] Local mongod unavailable (${err.message}). Using AES-256-GCM Encrypted Local Vault fallback until MONGODB_URI is configured.`
    );
    dbStatus.connected = true;
    dbStatus.mongoActive = false;
    dbStatus.mode = 'local-encrypted-file';
    dbStatus.host = 'server/data/healsphere-vault.json';
  }
}

export async function disconnectDatabase() {
  if (dbStatus.mongoActive) await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}