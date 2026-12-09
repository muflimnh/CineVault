import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type DemoUser = {
  fullName: string;
  email: string;
};

export type DemoSession = {
  user: DemoUser;
  token: 'cinevault-demo-token';
};

type AuthStore = {
  session: DemoSession | null;
  startSession: (user: DemoUser) => void;
  logout: () => void;
};

const DEMO_TOKEN = 'cinevault-demo-token';

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      session: null,
      startSession: (user) => set({ session: { user, token: DEMO_TOKEN } }),
      logout: () => set({ session: null }),
    }),
    { name: 'cinevault.demo-auth.v1' },
  ),
);
