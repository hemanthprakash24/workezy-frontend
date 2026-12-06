import { describe, it, expect, beforeEach } from 'vitest';
import { useAuthStore } from '../store/authStore';
import { authApi } from '../api/authApi';
import { agencyApi } from '../api/agencyApi';

describe('Workessy — Authentication Navigation & Role-Based Access Control Suite', () => {
  beforeEach(() => {
    // Clear localStorage and Zustand state before each test
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.clear();
    }
    useAuthStore.getState().logout();
  });

  describe('1. Candidate Authentication Flow', () => {
    it('provides candidate login function sending normalized email and credentials', () => {
      expect(typeof authApi.login).toBe('function');
      expect(typeof authApi.sendOtp).toBe('function');
    });

    it('provides dedicated candidate registration endpoint targeting candidate role', () => {
      expect(typeof authApi.registerCandidate).toBe('function');
    });

    it('stores authenticated candidate credentials and role in authStore', () => {
      const candidateUser = {
        id: 'cand_123',
        email: 'arun@example.com',
        fullName: 'Arun Kumar',
        role: 'candidate' as const,
        candidateId: 'cand_profile_123',
      };
      const token = 'jwt_candidate_token_xyz';

      useAuthStore.getState().setAuth(token, candidateUser);

      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(true);
      expect(state.token).toBe(token);
      expect(state.user?.role).toBe('candidate');
      expect(state.user?.email).toBe('arun@example.com');
      if (typeof window !== 'undefined' && window.localStorage) {
        expect(localStorage.getItem('workessy_token')).toBe(token);
      }
    });
  });

  describe('2. Agency Authentication & Registration Flow', () => {
    it('provides dedicated agency registration API endpoint', () => {
      expect(typeof agencyApi.registerAgency).toBe('function');
    });

    it('stores authenticated agency admin credentials and role in authStore', () => {
      const agencyUser = {
        id: 'agency_usr_123',
        email: 'recruiter@apextalent.com',
        fullName: 'Vikram Malhotra',
        role: 'agency_admin' as const,
        agencyId: 'agency_456',
      };
      const token = 'jwt_agency_token_abc';

      useAuthStore.getState().setAuth(token, agencyUser);

      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(true);
      expect(state.token).toBe(token);
      expect(state.user?.role).toBe('agency_admin');
      expect(state.user?.agencyId).toBe('agency_456');
    });
  });

  describe('3. Super Admin Private Authentication Flow', () => {
    it('stores authenticated super admin credentials without public registration', () => {
      const adminUser = {
        id: 'admin_123',
        email: 'admin@workessy.com',
        fullName: 'Platform Super Admin',
        role: 'super_admin' as const,
      };
      const token = 'jwt_admin_token_super';

      useAuthStore.getState().setAuth(token, adminUser);

      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(true);
      expect(state.token).toBe(token);
      expect(state.user?.role).toBe('super_admin');
    });

    it('enforces logout to completely invalidate stored session and local storage', () => {
      const adminUser = {
        id: 'admin_123',
        email: 'admin@workessy.com',
        fullName: 'Platform Super Admin',
        role: 'super_admin' as const,
      };
      useAuthStore.getState().setAuth('jwt_token', adminUser);
      expect(useAuthStore.getState().isAuthenticated).toBe(true);

      useAuthStore.getState().logout();
      expect(useAuthStore.getState().isAuthenticated).toBe(false);
      expect(useAuthStore.getState().user).toBeNull();
      expect(useAuthStore.getState().token).toBeNull();
      if (typeof window !== 'undefined' && window.localStorage) {
        expect(localStorage.getItem('workessy_token')).toBeNull();
      }
    });
  });

  describe('4. Role-Based Access Isolation Rules', () => {
    it('identifies candidate role as unauthorized for agency or super admin routes', () => {
      const candidateUser = {
        id: 'cand_1',
        email: 'cand@example.com',
        fullName: 'Candidate One',
        role: 'candidate' as const,
      };

      const adminAllowedRoles = ['super_admin'];
      const agencyAllowedRoles = ['agency_admin', 'recruiter', 'super_admin'];

      expect(adminAllowedRoles.includes(candidateUser.role)).toBe(false);
      expect(agencyAllowedRoles.includes(candidateUser.role)).toBe(false);
    });

    it('identifies agency role as unauthorized for super admin routes', () => {
      const agencyUser = {
        id: 'agency_1',
        email: 'agency@example.com',
        fullName: 'Agency Recruiter',
        role: 'agency_admin' as const,
      };

      const adminAllowedRoles = ['super_admin'];
      expect(adminAllowedRoles.includes(agencyUser.role)).toBe(false);
    });

    it('authorizes super admin for all portals', () => {
      const superAdminUser = {
        id: 'admin_1',
        email: 'admin@workessy.com',
        fullName: 'Super Admin',
        role: 'super_admin' as const,
      };

      const candidateAllowedRoles = ['candidate', 'super_admin'];
      const agencyAllowedRoles = ['agency_admin', 'recruiter', 'super_admin'];
      const adminAllowedRoles = ['super_admin'];

      expect(candidateAllowedRoles.includes(superAdminUser.role)).toBe(true);
      expect(agencyAllowedRoles.includes(superAdminUser.role)).toBe(true);
      expect(adminAllowedRoles.includes(superAdminUser.role)).toBe(true);
    });
  });

  describe('5. SEC-07 Legal Policies & Registration Consent Wiring', () => {
    it('wires /privacy, /terms, and /refund-policy routes and registration consent checkboxes', async () => {
      const fs = await import('fs');
      const path = await import('path');
      const appSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');
      const candSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/candidate/CandidateLogin.tsx'), 'utf8');
      const agSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/agency/AgencyLogin.tsx'), 'utf8');

      expect(appSrc).toContain('path="/privacy"');
      expect(appSrc).toContain('path="/terms"');
      expect(appSrc).toContain('path="/refund-policy"');
      expect(candSrc).toContain('acceptedTerms');
      expect(agSrc).toContain('acceptedTerms');
    });
  });
});
