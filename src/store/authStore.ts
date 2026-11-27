import { create } from 'zustand';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'candidate' | 'recruiter' | 'agency_admin' | 'super_admin';
  agencyId?: string;
  candidateId?: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  setAuth: (token: string, user: User) => void;
  logout: () => void;
}

const safeStorage = {
  getItem: (key: string): string | null => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(key);
      }
    } catch {}
    return null;
  },
  setItem: (key: string, value: string): void => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
      }
    } catch {}
  },
  removeItem: (key: string): void => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
      }
    } catch {}
  },
};

export const useAuthStore = create<AuthState>((set) => {
  const savedToken = safeStorage.getItem('workessy_token');
  const savedUser = safeStorage.getItem('workessy_user');

  let parsedUser: User | null = null;
  if (savedUser) {
    try {
      parsedUser = JSON.parse(savedUser);
    } catch {}
  }

  return {
    token: savedToken,
    user: parsedUser,
    isAuthenticated: Boolean(savedToken && parsedUser),
    setAuth: (token: string, user: User) => {
      safeStorage.setItem('workessy_token', token);
      safeStorage.setItem('workessy_user', JSON.stringify(user));
      set({ token, user, isAuthenticated: true });
    },
    logout: () => {
      safeStorage.removeItem('workessy_token');
      safeStorage.removeItem('workessy_user');
      set({ token: null, user: null, isAuthenticated: false });
    },
  };
});
