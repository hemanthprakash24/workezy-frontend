export const POLICY_VERSION = 'v1.0-2026-12-15';
export const POLICY_EFFECTIVE_DATE = 'December 15, 2026';
export const POLICY_APPROVAL_STATUS = 'Pending Founder & Legal Counsel Sign-Off';

const env = (key: string): string | undefined => {
  const val = (import.meta as any).env?.[key];
  return typeof val === 'string' && val.trim().length > 0 ? val.trim() : undefined;
};

export const MERCHANT_IDENTITY = {
  tradingName: 'Workezzy',
  legalBusinessName: env('VITE_LEGAL_BUSINESS_NAME') || null,
  businessConstitution: env('VITE_BUSINESS_CONSTITUTION') || null,
  registeredAddress: env('VITE_BUSINESS_ADDRESS') || null,
  websiteUrl: env('VITE_PUBLIC_SITE_URL') || 'https://workezzy.co.in',
  supportEmail: env('VITE_SUPPORT_EMAIL') || null,
  supportPhone: env('VITE_SUPPORT_PHONE') || null,
  supportHours: env('VITE_SUPPORT_HOURS') || 'Monday to Friday, 10:00 AM – 6:00 PM IST (excluding public holidays)',
  gstin: env('VITE_GSTIN') || null,
  grievanceContact: env('VITE_GRIEVANCE_CONTACT') || null,
};

export const APPROVED_PRICING = {
  gstRatePercent: 18,
  academyCourses: [
    {
      title: 'Professional Resume Building',
      slug: 'professional-resume-building',
      basePrice: 99,
      duration: '45 minutes',
      estimatedMinutes: 45,
      difficultyLevel: 'Beginner',
      targetAudience: 'Freshers, job seekers & career switchers',
      shortDescription: 'Structure your resume around verified projects, clear responsibilities, and ATS-friendly formatting.',
      lessonCount: 8,
    },
    {
      title: 'Interview Preparation Essentials',
      slug: 'interview-preparation-essentials',
      basePrice: 149,
      duration: '90 minutes',
      estimatedMinutes: 90,
      difficultyLevel: 'Beginner',
      targetAudience: 'Candidates preparing for HR & technical rounds',
      shortDescription: 'Master self-introductions, STAR behavioral responses, technical round structure, and salary discussions.',
      lessonCount: 8,
    },
    {
      title: 'Job Search Strategies',
      slug: 'job-search-strategies',
      basePrice: 99,
      duration: '45 minutes',
      estimatedMinutes: 45,
      difficultyLevel: 'Beginner',
      targetAudience: 'Active job seekers & final-year students',
      shortDescription: 'Decode job descriptions, target the right roles, track applications, and avoid recruitment scams.',
      lessonCount: 8,
    },
    {
      title: 'LinkedIn Profile Optimization',
      slug: 'linkedin-profile-optimization',
      basePrice: 99,
      duration: '45 minutes',
      estimatedMinutes: 45,
      difficultyLevel: 'Beginner',
      targetAudience: 'Students, working professionals & freelancers',
      shortDescription: 'Craft searchable headlines, a compelling About section, project proof, and recruiter-ready skills.',
      lessonCount: 6,
    },
    {
      title: 'Career Readiness for Freshers',
      slug: 'career-readiness-for-freshers',
      basePrice: 199,
      duration: '120 minutes',
      estimatedMinutes: 120,
      difficultyLevel: 'Beginner',
      targetAudience: 'Final-year students & recent graduates',
      shortDescription: 'Bridge college-to-corporate expectations with portfolio projects, workplace communication, and interview prep.',
      lessonCount: 7,
    },
    {
      title: 'HR Recruitment Fundamentals',
      slug: 'hr-recruitment-fundamentals',
      basePrice: 299,
      duration: '120 minutes',
      estimatedMinutes: 120,
      difficultyLevel: 'Intermediate',
      targetAudience: 'Aspiring recruiters, HR associates & talent coordinators',
      shortDescription: 'Learn end-to-end sourcing, Boolean search, JD intake, screening frameworks, and candidate experience.',
      lessonCount: 7,
    },
  ],
  recruitment: [
    { name: 'Job Requirement Slot', basePrice: 2500, unit: 'per slot (30 days validity)', gstApplicable: true },
    { name: 'Profile Reveal Package (30 Profiles)', basePrice: 999, unit: 'per requirement', gstApplicable: true },
    { name: 'Profile Reveal Package (50 Profiles)', basePrice: 1260, unit: 'per requirement', gstApplicable: true },
    { name: 'Candidate Job Assist (Optional)', basePrice: 200, unit: '6 months validity', gstApplicable: true },
  ],
};
