import fs from 'fs';
import path from 'path';
import type { UserProfile } from '../src/types';
import { buildInitialDatabase, type DatabaseSchema, type StoredUser } from './seed';

const DB_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.resolve(DB_DIR, 'cropwatch-db.json');

let cache: DatabaseSchema | null = null;

function ensureDir() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
}

export function loadDatabase(): DatabaseSchema {
  if (cache) return cache;
  ensureDir();
  if (!fs.existsSync(DB_FILE)) {
    const initial = buildInitialDatabase();
    saveDatabase(initial);
    cache = initial;
    return initial;
  }
  const raw = fs.readFileSync(DB_FILE, 'utf-8');
  cache = JSON.parse(raw) as DatabaseSchema;
  return cache;
}

export function saveDatabase(db: DatabaseSchema): void {
  ensureDir();
  cache = db;
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DB_FILE);
}

export function toPublicUser(user: StoredUser): UserProfile {
  const { passwordHash: _removed, ...profile } = user;
  return profile;
}
