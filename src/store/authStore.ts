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

export const useAuthStore = create<AuthState>((set) => {
  const savedToken = localStorage.getItem('workessy_token');
  const savedUser = localStorage.getItem('workessy_user');

  return {
    token: savedToken,
    user: savedUser ? JSON.parse(savedUser) : null,
    isAuthenticated: Boolean(savedToken && savedUser),
    setAuth: (token: string, user: User) => {
      localStorage.setItem('workessy_token', token);
      localStorage.setItem('workessy_user', JSON.stringify(user));
      set({ token, user, isAuthenticated: true });
    },
    logout: () => {
      localStorage.removeItem('workessy_token');
      localStorage.removeItem('workessy_user');
      set({ token: null, user: null, isAuthenticated: false });
    },
  };
});
