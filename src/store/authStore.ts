import { create } from 'zustand';

export type PortalScope = 'candidate' | 'agency' | 'admin';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'candidate' | 'recruiter' | 'agency_admin' | 'super_admin';
  agencyId?: string;
  productAccountType?: 'hiresmart' | 'ai_chiefs_only';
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
  getItem: (key: string, useSession = false): string | null => {
    try {
      const store = useSession ? window.sessionStorage : window.localStorage;
      if (typeof window !== 'undefined' && store) {
        return store.getItem(key);
      }
    } catch {}
    return memoryFallbackStorage.get(key) ?? null;
  },
  setItem: (key: string, value: string, useSession = false): void => {
    try {
      const store = useSession ? window.sessionStorage : window.localStorage;
      if (typeof window !== 'undefined' && store) {
        store.setItem(key, value);
        return;
      }
    } catch {}
    memoryFallbackStorage.set(key, value);
  },
  removeItem: (key: string, useSession = false): void => {
    try {
      const store = useSession ? window.sessionStorage : window.localStorage;
      if (typeof window !== 'undefined' && store) {
        store.removeItem(key);
        return;
      }
    } catch {}
    memoryFallbackStorage.delete(key);
  },
};

// Purge any legacy persisted portal tokens from localStorage so every browser tab is strictly session-isolated
try {
  if (typeof window !== 'undefined' && window.localStorage) {
    ['admin', 'agency', 'candidate'].forEach((p) => {
      window.localStorage.removeItem(`workessy_token_${p}`);
      window.localStorage.removeItem(`workessy_user_${p}`);
    });
    window.localStorage.removeItem('workessy_last_portal');
  }
} catch {}

export function getPortalFromPath(pathname?: string): PortalScope {
  const path =
    pathname ??
    (typeof window !== 'undefined' ? window.location.pathname : '/');
  if (path.startsWith('/admin')) return 'admin';
  if (path.startsWith('/agency') || path.startsWith('/hiresmart') || path.startsWith('/ai-chiefs')) return 'agency';
  if (path.startsWith('/candidate') || path.startsWith('/jobs')) return 'candidate';
  // On public/shared routes ('/', '/demo', '/academy', etc.), check ONLY this tab's sessionStorage
  const last = safeStorage.getItem('workessy_last_portal', true) as PortalScope | null;
  if (last === 'agency' || last === 'candidate') {
    if (safeStorage.getItem(`workessy_token_${last}`, true)) return last;
  }
  if (safeStorage.getItem('workessy_token_agency', true)) return 'agency';
  return 'candidate';
}

export function getPortalFromRole(role?: User['role']): PortalScope {
  if (role === 'super_admin') return 'admin';
  if (role === 'agency_admin' || role === 'recruiter') return 'agency';
  return 'candidate';
}

export function getTokenForPortal(portal: PortalScope): string | null {
  const direct = safeStorage.getItem(`workessy_token_${portal}`, true);
  if (direct) return direct;
  if (portal !== 'admin') {
    return safeStorage.getItem('workessy_token_admin', true) || null;
  }
  return null;
}

export function clearPortalSession(portal: PortalScope): void {
  safeStorage.removeItem(`workessy_token_${portal}`, true);
  safeStorage.removeItem(`workessy_user_${portal}`, true);
  if (safeStorage.getItem('workessy_last_portal', true) === portal) {
    safeStorage.removeItem('workessy_last_portal', true);
  }
}

function readPortalSession(portal: PortalScope): { token: string | null; user: User | null } {
  const savedToken = safeStorage.getItem(`workessy_token_${portal}`, true);
  const savedUser = safeStorage.getItem(`workessy_user_${portal}`, true);
  let parsedUser: User | null = null;
  if (savedUser) {
    try {
      parsedUser = JSON.parse(savedUser);
    } catch {}
  }
  if (savedToken && parsedUser) {
    return { token: savedToken, user: parsedUser };
  }
  if (portal !== 'admin') {
    return readPortalSession('admin');
  }
  return { token: null, user: null };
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
      safeStorage.setItem(`workessy_token_${portal}`, token, true);
      safeStorage.setItem(`workessy_user_${portal}`, JSON.stringify(user), true);
      if (portal !== 'admin') {
        safeStorage.setItem('workessy_last_portal', portal, true);
      }
      set({ token, user, isAuthenticated: true });
    },
    logout: () => {
      const currentUser = get().user;
      const portal =
        typeof window !== 'undefined' &&
        (window.location.pathname.startsWith('/admin') ||
          window.location.pathname.startsWith('/agency') ||
          window.location.pathname.startsWith('/hiresmart') ||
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
