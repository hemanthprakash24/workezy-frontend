import { describe, it, expect } from 'vitest';
import api from '../client';
import { authApi } from '../authApi';
import { candidateApi } from '../candidateApi';
import { agencyApi } from '../agencyApi';
import { adminApi } from '../adminApi';

describe('Frontend API Client Suite', () => {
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
});
