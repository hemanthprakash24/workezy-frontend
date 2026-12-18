import api from './client';

export interface JobFilterParams {
  search?: string;
  skills?: string;
  location?: string;
  remote?: boolean;
  employmentType?: string;
  minExp?: number;
  maxExp?: number;
  page?: number;
  limit?: number;
  sortBy?: 'recent' | 'salary' | 'experience' | 'openings';
}

export const jobsApi = {
  getPublicJobs: (params?: JobFilterParams) =>
    api.get('/jobs/public', { params }),
  getPublicJobById: (id: string) =>
    api.get(`/jobs/public/${id}`),
  applyForJob: (
    id: string,
    notes?: string,
    options?: { consentScope?: 'requirement_only' | 'public_to_agencies'; referralSource?: string; utmSource?: string }
  ) =>
    api.post(`/jobs/public/${id}/apply`, { notes, ...options }),
};
