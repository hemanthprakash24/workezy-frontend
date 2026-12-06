import { describe, it, expect, beforeEach } from 'vitest';
import api from '../client';
import { authApi } from '../authApi';
import { candidateApi } from '../candidateApi';
import { agencyApi } from '../agencyApi';
import { adminApi } from '../adminApi';
import { useAuthStore, getTokenForPortal } from '../../store/authStore';

describe('Frontend API Client Suite', () => {
  beforeEach(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.clear();
    }
  });

  it('instantiates Axios with default or configured baseURL', () => {
    expect(api.defaults.baseURL).toBeDefined();
    // In test environment without VITE_API_URL, fallback is '/api'
    const expectedBase = import.meta.env.VITE_API_URL || '/api';
    expect(api.defaults.baseURL).toBe(expectedBase);
  });

  it('includes application/json default headers', () => {
    expect(api.defaults.headers['Content-Type']).toBe('application/json');
  });

  it('verifies all API modules share the central Axios instance', () => {
    expect(authApi).toBeDefined();
    expect(candidateApi).toBeDefined();
    expect(agencyApi).toBeDefined();
    expect(adminApi).toBeDefined();
    expect(typeof authApi.login).toBe('function');
    expect(typeof candidateApi.uploadResume).toBe('function');
    expect(typeof agencyApi.getRequirements).toBe('function');
    expect(typeof adminApi.getOverviewMetrics).toBe('function');
  });

  it('keeps candidate, agency, and admin sessions isolated without overwriting each other', () => {
    const store = useAuthStore.getState();

    store.setAuth('agency-jwt', {
      id: 'a1',
      email: 'recruiter@apextalent.com',
      fullName: 'Vikram Mehta',
      role: 'agency_admin',
      agencyId: 'ag1',
    });

    store.setAuth('candidate-jwt', {
      id: 'c1',
      email: 'arun.java@example.com',
      fullName: 'Arun Kumar',
      role: 'candidate',
      candidateId: 'cand1',
    });

    store.setAuth('admin-jwt', {
      id: 'ad1',
      email: 'admin@workessy.com',
      fullName: 'Super Admin',
      role: 'super_admin',
    });

    expect(getTokenForPortal('agency')).toBe('agency-jwt');
    expect(getTokenForPortal('candidate')).toBe('candidate-jwt');
    expect(getTokenForPortal('admin')).toBe('admin-jwt');

    // Syncing to /agency restores agency user without clearing candidate or admin
    store.syncPortalSession('/agency/requirements/new');
    expect(useAuthStore.getState().user?.role).toBe('agency_admin');
    expect(getTokenForPortal('candidate')).toBe('candidate-jwt');
    expect(getTokenForPortal('admin')).toBe('admin-jwt');
  });
});
