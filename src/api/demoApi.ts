import axios from 'axios';

const DEMO_TOKEN_KEY = 'workezzy_demo_token';

const demoClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

demoClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = window.sessionStorage.getItem(DEMO_TOKEN_KEY);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export const demoTokenStorage = {
  get: (): string | null =>
    typeof window !== 'undefined' ? window.sessionStorage.getItem(DEMO_TOKEN_KEY) : null,
  set: (token: string) => {
    if (typeof window !== 'undefined') window.sessionStorage.setItem(DEMO_TOKEN_KEY, token);
  },
  clear: () => {
    if (typeof window !== 'undefined') window.sessionStorage.removeItem(DEMO_TOKEN_KEY);
  },
};

export interface DemoSkillInput {
  skillName: string;
  matchRule:
    | 'mandatory_current_project'
    | 'mandatory_current_or_previous'
    | 'preferred_current_or_previous'
    | 'additional_general';
  minYearsExperience?: number;
  weight?: number;
}

export const demoApi = {
  startSession: () => demoClient.post('/demo/session'),
  getSession: () => demoClient.get('/demo/session'),
  resetSession: () => demoClient.post('/demo/session/reset'),
  getCandidates: (params?: { stack?: string; search?: string }) =>
    demoClient.get('/demo/candidates', { params }),
  getSampleCv: (id: string) => demoClient.get(`/demo/candidates/${id}/sample-cv`),
  analyzeJdPreset: (sampleJdId: string) =>
    demoClient.post('/demo/analyze-jd', { sampleJdId }),
  analyzeCustomJd: (payload: { title?: string; description?: string; file?: File }) => {
    if (payload.file) {
      const formData = new FormData();
      if (payload.title) formData.append('title', payload.title);
      if (payload.description) formData.append('description', payload.description);
      formData.append('file', payload.file);
      return demoClient.post('/demo/analyze-jd', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    return demoClient.post('/demo/analyze-jd', {
      title: payload.title,
      description: payload.description,
    });
  },
  updateRequirement: (payload: {
    title: string;
    description: string;
    location: string;
    openToRemote: boolean;
    minExperienceYears: number;
    maxExperienceYears: number;
    skills: DemoSkillInput[];
  }) => demoClient.put('/demo/requirement', payload),
  runMatching: () => demoClient.post('/demo/match'),
  setCandidateDecision: (
    candidateId: string,
    status: 'shortlisted' | 'rejected' | 'pending',
    note?: string
  ) => demoClient.patch(`/demo/candidates/${candidateId}/decision`, { status, note }),
  submitLead: (payload: {
    actionType: 'request_demo' | 'register_agency' | 'explore_pricing' | 'contact';
    name: string;
    email: string;
    companyName: string;
    phone?: string;
    message?: string;
    consentGiven: boolean;
  }) => demoClient.post('/demo/leads', payload),
};
