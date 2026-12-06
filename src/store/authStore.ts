import { create } from 'zustand';

export type PortalScope = 'candidate' | 'agency' | 'admin';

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
  syncPortalSession: (pathname?: string) => void;
}

const memoryFallbackStorage = new Map<string, string>();

const safeStorage = {
  getItem: (key: string): string | null => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(key);
      }
    } catch {}
    return memoryFallbackStorage.get(key) ?? null;
  },
  setItem: (key: string, value: string): void => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
        return;
      }
    } catch {}
    memoryFallbackStorage.set(key, value);
  },
  removeItem: (key: string): void => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
        return;
      }
    } catch {}
    memoryFallbackStorage.delete(key);
  },
};

export function getPortalFromPath(pathname?: string): PortalScope {
  const path =
    pathname ??
    (typeof window !== 'undefined' ? window.location.pathname : '/');
  if (path.startsWith('/admin')) return 'admin';
  if (path.startsWith('/agency')) return 'agency';
  if (path.startsWith('/candidate') || path.startsWith('/jobs')) return 'candidate';
  // On shared routes like '/', pick whichever portal was last active or first available
  const last = safeStorage.getItem('workessy_last_portal') as PortalScope | null;
  if (last === 'admin' || last === 'agency' || last === 'candidate') {
    if (safeStorage.getItem(`workessy_token_${last}`)) return last;
  }
  if (safeStorage.getItem('workessy_token_agency')) return 'agency';
  if (safeStorage.getItem('workessy_token_admin')) return 'admin';
  return 'candidate';
}

export function getPortalFromRole(role?: User['role']): PortalScope {
  if (role === 'super_admin') return 'admin';
  if (role === 'agency_admin' || role === 'recruiter') return 'agency';
  return 'candidate';
}

export function getTokenForPortal(portal: PortalScope): string | null {
  return safeStorage.getItem(`workessy_token_${portal}`) || null;
}

export function clearPortalSession(portal: PortalScope): void {
  safeStorage.removeItem(`workessy_token_${portal}`);
  safeStorage.removeItem(`workessy_user_${portal}`);
}

function readPortalSession(portal: PortalScope): { token: string | null; user: User | null } {
  const savedToken = safeStorage.getItem(`workessy_token_${portal}`);
  const savedUser = safeStorage.getItem(`workessy_user_${portal}`);
  let parsedUser: User | null = null;
  if (savedUser) {
    try {
      parsedUser = JSON.parse(savedUser);
    } catch {}
  }
  return { token: savedToken, user: parsedUser };
}

export const useAuthStore = create<AuthState>((set, get) => {
  const initialPortal = getPortalFromPath();
  const initial = readPortalSession(initialPortal);

  return {
    token: initial.token,
    user: initial.user,
    isAuthenticated: Boolean(initial.token && initial.user),
    setAuth: (token: string, user: User) => {
      const portal = getPortalFromRole(user.role);
      safeStorage.setItem(`workessy_token_${portal}`, token);
      safeStorage.setItem(`workessy_user_${portal}`, JSON.stringify(user));
      safeStorage.setItem('workessy_last_portal', portal);
      set({ token, user, isAuthenticated: true });
    },
    logout: () => {
      const currentUser = get().user;
      const portal =
        typeof window !== 'undefined' &&
        (window.location.pathname.startsWith('/admin') ||
          window.location.pathname.startsWith('/agency') ||
          window.location.pathname.startsWith('/candidate'))
          ? getPortalFromPath(window.location.pathname)
          : getPortalFromRole(currentUser?.role);
      clearPortalSession(portal);
      set({ token: null, user: null, isAuthenticated: false });
    },
    syncPortalSession: (pathname?: string) => {
      const portal = getPortalFromPath(pathname);
      const session = readPortalSession(portal);
      const cur = get();
      if (cur.token !== session.token || cur.user?.id !== session.user?.id) {
        set({
          token: session.token,
          user: session.user,
          isAuthenticated: Boolean(session.token && session.user),
        });
      }
    },
  };
});
