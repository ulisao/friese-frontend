// src/stores/adminAuth.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AdminSession {
  token:   string;
  company: { id: string; email: string; name: string };
}

interface AdminAuthState {
  session:    AdminSession | null;
  setSession: (s: AdminSession) => void;
  clearSession: () => void;
}

export const useAdminAuth = create<AdminAuthState>()(
  persist(
    (set) => ({
      session: null,
      setSession: (session) => set({ session }),
      clearSession: () => set({ session: null }),
    }),
    { name: 'friese-admin-session' }
  )
);