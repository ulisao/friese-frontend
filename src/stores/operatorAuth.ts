// src/stores/operatorAuth.ts
import { openDB } from 'idb';
import { create } from 'zustand';

// ─── IndexedDB helpers ───────────────────────────────────────────────────────

const DB_NAME    = 'friese-operator';
const DB_VERSION = 1;
const STORE_NAME = 'auth';

async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    }
  });
}

export async function saveTokenToIDB(token: string, deviceId: string, operatorName: string, companyName: string) {
  const db = await getDB();
  await db.put(STORE_NAME, { token, deviceId, operatorName, companyName }, 'session');
}

export async function loadSessionFromIDB(): Promise<{
  token: string;
  deviceId: string;
  operatorName: string;
  companyName: string;
} | null> {
  try {
    const db = await getDB();
    return (await db.get(STORE_NAME, 'session')) ?? null;
  } catch {
    return null;
  }
}

export async function clearSessionFromIDB() {
  const db = await getDB();
  await db.delete(STORE_NAME, 'session');
}

// ─── Zustand store ───────────────────────────────────────────────────────────

interface OperatorSession {
  token:        string;
  deviceId:     string;
  operatorName: string;
  companyName:  string;
}

interface OperatorAuthState {
  session:     OperatorSession | null;
  hydrated:    boolean;
  setSession:  (s: OperatorSession) => void;
  clearSession: () => void;
  hydrate:     () => Promise<void>;
}

export const useOperatorAuth = create<OperatorAuthState>((set) => ({
  session:  null,
  hydrated: false,

  setSession: (session) => {
    saveTokenToIDB(session.token, session.deviceId, session.operatorName, session.companyName);
    set({ session });
  },

  clearSession: () => {
    clearSessionFromIDB();
    set({ session: null });
  },

  // Llamar al montar la app — restaura la sesión desde IndexedDB
  hydrate: async () => {
    const saved = await loadSessionFromIDB();
    set({ session: saved, hydrated: true });
  },
}));