import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, useParams } from 'react-router-dom';
import {
  Search,
  MapPin,
  Briefcase,
  Sparkles,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  X,
  Send,
  Building2,
  Globe,
  SlidersHorizontal,
  Clock,
  Layers,
  ExternalLink,
} from 'lucide-react';
import { jobsApi } from '../../api/jobsApi';
import { candidateApi } from '../../api/candidateApi';
import api from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { SeoHead, PREFERRED_ORIGIN } from '../../components/SeoHead';

interface JobSkill {
  skillName: string;
  matchRule: string;
  minYearsExperience?: number;
  weight?: number;
}

interface PublicJob {
  id: string;
  _id: string;
  title: string;
  companyName?: string;
  isConfidential?: boolean;
  domain?: string;
  description: string;
  location: string;
  openToRemote: boolean;
  employmentType: 'full_time' | 'contract' | 'any';
  minExperienceYears?: number | null;
  maxExperienceYears?: number | null;
  minSalaryLPA?: number;
  maxSalaryLPA?: number;
  noticePeriodDaysMax?: number;
  openingsCount: number;
  postedAt: string;
  postingType?: 'requirement' | 'free_job_posting';
  externalApplyUrl?: string;
  skills: JobSkill[];
}

export const BrowseJobs: React.FC = () => {
  const navigate = useNavigate();
  const { id: routeJobId } = useParams<{ id?: string }>();
  const [searchParams] = useSearchParams();
  const { user, isAuthenticated } = useAuthStore();

  const [jobs, setJobs] = useState<PublicJob[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters state (hydrated from URL params if arriving from LandingPage hero search)
  const [searchTerm, setSearchTerm] = useState(() => searchParams.get('search') || '');
  const [selectedLocation, setSelectedLocation] = useState(() => searchParams.get('location') || '');
  const [isRemoteOnly, setIsRemoteOnly] = useState(false);
  const [employmentType, setEmploymentType] = useState('all');
  const [experience, setExperience] = useState<string>('all');
  const [freshness, setFreshness] = useState<'all' | '24h' | '3d' | '7d' | '30d'>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'salary' | 'experience' | 'openings' | 'relevant'>('recent');
  const [page, setPage] = useState(1);
  const [candidateProfile, setCandidateProfile] = useState<{
    skills: string[];
    title: string;
    city: string;
  } | null>(null);

  // Active preview & application modal state
  const [previewJob, setPreviewJob] = useState<PublicJob | null>(null);
  const [selectedJob, setSelectedJob] = useState<PublicJob | null>(null);
  const [applicationNotes, setApplicationNotes] = useState('');
  const [consentScope, setConsentScope] = useState<'requirement_only' | 'public_to_agencies'>('requirement_only');
  const [applying, setApplying] = useState(false);
  const [intelligentCreditsAvailable,setIntelligentCreditsAvailable]=useState(false);
  const [appliedJobIds, setAppliedJobIds] = useState<Set<string>>(new Set());
  const [applicationSuccessMsg, setApplicationSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (routeJobId) {
      jobsApi
        .getPublicJobById(routeJobId)
        .then((res) => {
          if (res.data?.success && res.data.job) {
            setPreviewJob(res.data.job);
          }
        })
        .catch(() => {});
    }
  }, [routeJobId]);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'candidate') {
      candidateApi
        .getApplications()
        .then((res) => {
          if (res.data.success && Array.isArray(res.data.applications)) {
            const ids = new Set<string>(
              res.data.applications
                .map((app: any) =>
                  typeof app.requirementId === 'object' ? app.requirementId?._id : app.requirementId
                )
                .filter(Boolean)
            );
            setAppliedJobIds(ids);
          }
        })
        .catch((err) => console.warn('Could not load application history:', err));

      candidateApi
        .getProfile()
        .then((res) => {
          if (res.data.success) {
            const cand = res.data.candidate;
            const skillRows = Array.isArray(res.data.skills?.all) ? res.data.skills.all : Array.isArray(res.data.skills) ? res.data.skills : [];
            const skillNames = [...new Set<string>(skillRows.map((s: any) => String(s.skillName || '').trim().toLowerCase()).filter(Boolean))];
            setCandidateProfile({
              skills: skillNames,
              title: String(cand?.currentTitle || '').toLowerCase(),
              city: String(cand?.currentCity || '').toLowerCase(),
            });
          }
        })
        .catch(() => {});
    }
  }, [isAuthenticated, user]);

  const computeResumeRelevance = (job: PublicJob): number => {
    if (!candidateProfile) return 0;
    let score = 0;
    const jobText = String(job.title + ' ' + (job.description || '')).toLowerCase();
    const jobSkills = [...new Set((job.skills || []).map((s) => s.skillName.trim().toLowerCase()).filter(Boolean))];
    const candidateSkills=new Set(candidateProfile.skills);
    const containsTerm = (text:string,term:string) => {
      const haystack=text.toLowerCase();
      let index=haystack.indexOf(term.toLowerCase());
      while(index>=0){
        const before=haystack[index-1]||'', after=haystack[index+term.length]||'';
        if(!/[a-z0-9]/.test(before)&&!/[a-z0-9]/.test(after)) return true;
        index=haystack.indexOf(term.toLowerCase(),index+1);
      }
      return false;
    };
    if(jobSkills.length){
      score += Math.round(70 * jobSkills.filter(skill=>candidateSkills.has(skill)).length / jobSkills.length);
    } else {
      score += Math.min(50,candidateProfile.skills.filter(skill=>containsTerm(jobText,skill)).length*10);
    }
    if(candidateProfile.title){
      const tokens=candidateProfile.title.split(/\s+/).filter(t=>t.length>=3);
      score+=tokens.length?Math.round(20*tokens.filter(t=>containsTerm(job.title,t)).length/tokens.length):0;
    }
    if(candidateProfile.city && job.location && job.location.toLowerCase().includes(candidateProfile.city)) score+=10;

    return Math.min(100, score);
  };

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError(null);

      let minExpParam: number | undefined;
      let maxExpParam: number | undefined;
      if (experience === '0-2') {
        minExpParam = 0;
        maxExpParam = 2;
      } else if (experience === '3-5') {
        minExpParam = 3;
        maxExpParam = 5;
      } else if (experience === '6-10') {
        minExpParam = 6;
        maxExpParam = 10;
      } else if (experience === '10+') {
        minExpParam = 10;
      }

      const params: any = {
        search: searchTerm || undefined,
        location: selectedLocation || undefined,
        remote: isRemoteOnly ? true : undefined,
        employmentType: employmentType !== 'all' ? employmentType : undefined,
        minExp: minExpParam,
        maxExp: maxExpParam,
        freshness: freshness !== 'all' ? freshness : undefined,
        sortBy: sortBy === 'relevant' ? 'recent' : sortBy,
        page: sortBy === 'relevant' ? 1 : page,
        limit: sortBy === 'relevant' ? 50 : 12,
      };

      const res = await jobsApi.getPublicJobs(params);
      if (res.data.success) {
        let list: PublicJob[] = res.data.jobs || [];
        if (sortBy === 'relevant') {
          if(candidateProfile) list = [...list].sort((a, b) => computeResumeRelevance(b) - computeResumeRelevance(a));
          list=list.slice((page-1)*12,page*12);
        }
        setJobs(list);
        setTotal(sortBy === 'relevant' ? Math.min(50,res.data.total||0) : res.data.total || 0);
        setPreviewJob((prev) => (prev && list.some((j) => j.id === prev.id) ? prev : list[0] || null));
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load job listings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [selectedLocation, isRemoteOnly, employmentType, experience, freshness, sortBy, page]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchJobs();
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedLocation('');
    setIsRemoteOnly(false);
    setEmploymentType('all');
    setExperience('all');
    setFreshness('all');
    setSortBy('recent');
    setPage(1);
  };

  const handleApplyClick = (job: PublicJob) => {
    if (job.externalApplyUrl) {
      window.open(job.externalApplyUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    if (!isAuthenticated) {
      const targetPath = routeJobId ? `/jobs/${routeJobId}` : `/jobs/${job.id}`;
      navigate(`/candidate/login?redirect=${encodeURIComponent(targetPath)}`, { state: { returnTo: targetPath } });
      return;
    }
    if (user?.role !== 'candidate') {
      alert('Only candidates can submit job applications. Please sign in with a candidate account.');
      return;
    }
    setSelectedJob(job);
    setApplicationNotes('');
    setConsentScope('requirement_only');
    setIntelligentCreditsAvailable(false);
    api.get('/growth/candidate/entitlements').then(r=>{
      const t=r.data?.entitlements?.totalsByCategory || {};
      const c=['candidate_resume_pro','candidate_career_apply'];
      setIntelligentCreditsAvailable(c.reduce((n,k)=>n+Number(t[k]?.jd_resume_customization||0),0)>0 && c.reduce((n,k)=>n+Number(t[k]?.intelligent_application||0),0)>0);
    }).catch(()=>undefined);
    setApplicationSuccessMsg(null);
  };

  const handleConfirmApplication = async () => {
    if (!selectedJob) return;
    try {
      setApplying(true);
      const res = await jobsApi.applyForJob(selectedJob.id, applicationNotes, {
        consentScope,
        referralSource: searchParams.get('ref') || undefined,
        utmSource: searchParams.get('utm_source') || undefined,
      });
      if (res.data.success) {
        setAppliedJobIds((prev) => new Set(prev).add(selectedJob.id));
        setApplicationSuccessMsg('Application submitted successfully! Your submitted profile is awaiting recruiter screening.');
        setTimeout(() => {
          setSelectedJob(null);
          setApplicationSuccessMsg(null);
        }, 2200);
      }
    } catch (err: any) {
      alert(`Application failed: ${err.response?.data?.message || err.message}`);
    } finally {
      setApplying(false);
    }
  };

  const handleIntelligentApplication = async () => {
    if (!selectedJob || applying || !intelligentCreditsAvailable || consentScope !== 'requirement_only') return;
    const jobId=selectedJob.id;
    try {
      setApplying(true);
      const res=await api.post('/growth/candidate/customize-and-apply',{requirementId:jobId});
      if(res.data?.success){
        setAppliedJobIds(prev=>new Set(prev).add(jobId));
        setApplicationSuccessMsg('Tailored resume generated and application submitted. One customization and one application credit used.');
        setIntelligentCreditsAvailable(false);
      }
    } catch(err:any){
      alert(err?.response?.data?.message || 'Unable to submit. Check application history before trying again.');
    } finally { setApplying(false); }
  };

  const totalPages = Math.max(1, Math.ceil(total / 12));

  const activeJsonLd: Array<Record<string, unknown>> = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${PREFERRED_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Jobs', item: `${PREFERRED_ORIGIN}/jobs` },
      ],
    },
    ...(previewJob
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'JobPosting',
            title: previewJob.title,
            description: previewJob.description || `${previewJob.title} opening on Workezzy`,
            datePosted: previewJob.postedAt,
            employmentType: previewJob.employmentType === 'contract' ? 'CONTRACTOR' : 'FULL_TIME',
            hiringOrganization: {
              '@type': 'Organization',
              name: previewJob.isConfidential
                ? 'Confidential Employer on Workezzy'
                : previewJob.companyName || 'Verified Employer on Workezzy',
            },
            jobLocationType: previewJob.openToRemote ? 'TELECOMMUTE' : undefined,
            jobLocation: {
              '@type': 'Place',
              address: {
                '@type': 'PostalAddress',
                addressLocality: previewJob.location || 'India',
                addressCountry: 'IN',
              },
            },
            url: `${PREFERRED_ORIGIN}/jobs/${previewJob.id}`,
          },
        ]
      : jobs.slice(0, 10).map((j) => ({
          '@context': 'https://schema.org',
          '@type': 'JobPosting',
          title: j.title,
          description: j.description || `${j.title} opening on Workezzy`,
          datePosted: j.postedAt,
          employmentType: j.employmentType === 'contract' ? 'CONTRACTOR' : 'FULL_TIME',
          hiringOrganization: {
            '@type': 'Organization',
            name: j.isConfidential
              ? 'Confidential Employer on Workezzy'
              : j.companyName || 'Verified Employer on Workezzy',
          },
          jobLocationType: j.openToRemote ? 'TELECOMMUTE' : undefined,
          jobLocation: {
            '@type': 'Place',
            address: {
              '@type': 'PostalAddress',
              addressLocality: j.location || 'India',
              addressCountry: 'IN',
            },
          },
          url: `${PREFERRED_ORIGIN}/jobs/${j.id}`,
        }))),
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <SeoHead
        title={previewJob ? `${previewJob.title} — Job Opening | Workezzy` : 'Explore Active Jobs in India | Workezzy'}
        description={
          previewJob
            ? `Apply for ${previewJob.title}${previewJob.location ? ` in ${previewJob.location}` : ''} with verified project-evidence matching on Workezzy.`
            : 'Search active IT and non-IT job openings across India by designation, skill, and location and apply directly with project-evidence matching.'
        }
        canonicalPath={routeJobId ? `/jobs/${routeJobId}` : '/jobs'}
        jsonLd={activeJsonLd}
      />
      {/* Futuristic Dark Search Header */}
      <div className="relative overflow-hidden bg-[#04091e] py-10 px-4 sm:px-6 lg:px-8 text-white">
        <div className="pointer-events-none absolute -top-20 left-1/3 h-72 w-72 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 right-1/4 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-bold text-cyan-300 mb-2">
                <Sparkles className="h-3.5 w-3.5" /> Free Candidate Applications • Project-Evidence Matching
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                Explore Active Career Openings
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-300">
                Search by role, skill, or city — click any role to inspect required project skills and apply in one click.
              </p>
            </div>
            {isAuthenticated && user?.role === 'candidate' && (
              <button
                onClick={() => navigate('/candidate')}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-white backdrop-blur hover:bg-white/15 transition cursor-pointer"
              >
                Candidate Dashboard <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Search & Filter Command Bar */}
          <div className="rounded-2xl border border-white/15 bg-white/10 p-3 sm:p-4 backdrop-blur-xl shadow-2xl">
            <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
              <div className="md:col-span-5 relative">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-cyan-300" />
                <input
                  type="text"
                  placeholder="Job title, skill (e.g. Sales, QuickBooks, React)..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-slate-950/60 py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div className="md:col-span-3 relative">
                <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-cyan-300" />
                <input
                  type="text"
                  placeholder="City (e.g. Chennai, Bengaluru)"
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-slate-950/60 py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <select
                  value={experience}
                  onChange={(e) => {
                    setExperience(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-xl border border-white/10 bg-slate-950/70 py-2.5 px-3 text-sm text-white focus:border-cyan-400 focus:outline-none"
                >
                  <option value="all">Any Experience</option>
                  <option value="0-2">0 – 2 Years</option>
                  <option value="3-5">3 – 5 Years</option>
                  <option value="6-10">6 – 10 Years</option>
                  <option value="10+">10+ Years</option>
                </select>
              </div>
              <button
                type="submit"
                className="md:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:from-cyan-400 hover:to-emerald-400 transition cursor-pointer shadow-lg shadow-cyan-500/20"
              >
                <Search className="h-4 w-4" /> Find Jobs
              </button>
            </form>

            {/* Quick-Filter Pills */}
            <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-slate-300 font-semibold">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-cyan-300" /> Quick Filters:
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsRemoteOnly(!isRemoteOnly);
                    setPage(1);
                  }}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-semibold border transition cursor-pointer ${
                    isRemoteOnly
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                      : 'bg-white/5 text-slate-200 border-white/15 hover:bg-white/10'
                  }`}
                >
                  <Globe className="h-3 w-3" /> Remote Only
                </button>
                {[
                  { id: 'all', label: 'All Types' },
                  { id: 'full_time', label: 'Full-Time' },
                  { id: 'contract', label: 'Contract' },
                ].map((et) => (
                  <button
                    key={et.id}
                    type="button"
                    onClick={() => {
                      setEmploymentType(et.id);
                      setPage(1);
                    }}
                    className={`rounded-full px-3 py-1 font-semibold border transition cursor-pointer ${
                      employmentType === et.id
                        ? 'bg-indigo-500 text-white border-indigo-400'
                        : 'bg-white/5 text-slate-200 border-white/15 hover:bg-white/10'
                    }`}
                  >
                    {et.label}
                  </button>
                ))}
                {(searchTerm || selectedLocation || isRemoteOnly || employmentType !== 'all' || experience !== 'all' || freshness !== 'all') && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="rounded-full px-3 py-1 font-semibold text-rose-300 border border-rose-400/30 bg-rose-500/10 hover:bg-rose-500/20 cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 min-w-0 max-w-full">
                <div className="flex items-center gap-1.5 min-w-0 max-w-full">
                  <span className="text-slate-300 shrink-0">Freshness:</span>
                  <select
                    aria-label="Job freshness filter"
                    value={freshness}
                    onChange={(e) => {
                      setFreshness(e.target.value as any);
                      setPage(1);
                    }}
                    className="min-w-0 max-w-[180px] rounded-lg border border-white/15 bg-slate-950/70 px-2.5 py-1 text-xs font-semibold text-white focus:outline-none"
                  >
                    <option value="all">Any Time</option>
                    <option value="24h">Last 24 Hours</option>
                    <option value="3d">Last 3 Days</option>
                    <option value="7d">Last 7 Days</option>
                    <option value="30d">Last 30 Days</option>
                  </select>
                </div>
                <div className="flex items-center gap-2 min-w-0 max-w-full">
                  <span className="text-slate-300 shrink-0">Sort:</span>
                <select
                  aria-label="Sort jobs"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as any);
                    setPage(1);
                  }}
                  className="min-w-0 max-w-[180px] truncate rounded-lg border border-white/15 bg-slate-950/70 px-2.5 py-1 text-xs font-semibold text-white focus:outline-none"
                >
                  <option value="recent">Most Recent</option>
                  <option value="relevant">Resume relevance (latest 50)</option>
                  <option value="salary">Highest Salary</option>
                  <option value="experience">Experience</option>
                  <option value="openings">Most Openings</option>
                </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl py-8 px-4 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-center justify-between text-xs text-slate-600">
          <span>
            Showing <strong className="text-slate-900">{jobs.length}</strong> of{' '}
            <strong className="text-slate-900">{total}</strong> active vacancies
          </span>
          {totalPages > 1 && (
            <span>
              Page <strong>{page}</strong> of <strong>{totalPages}</strong>
            </span>
          )}
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              {[1, 2, 3, 4].map((idx) => (
                <div key={idx} className="h-44 rounded-2xl border border-slate-200 bg-white p-5 animate-pulse" />
              ))}
            </div>
            <div className="hidden lg:block lg:col-span-5 h-96 rounded-2xl border border-slate-200 bg-white p-6 animate-pulse" />
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-800">
            <AlertCircle className="mx-auto h-8 w-8 text-rose-500 mb-2" />
            <p className="text-sm font-semibold">{error}</p>
            <button
              onClick={fetchJobs}
              className="mt-3 rounded-lg bg-rose-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && jobs.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white py-16 px-6 text-center shadow-sm">
            <Building2 className="mx-auto h-12 w-12 text-slate-300 mb-3" />
            <h3 className="text-base font-bold text-slate-900">No active job requirements match your criteria</h3>
            <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
              Try adjusting your search keywords, broadening your experience range, or resetting filters.
            </p>
            <button
              onClick={resetFilters}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 transition cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        )}

        {/* Split View: Job Cards + Sticky Preview Drawer */}
        {!loading && !error && jobs.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Job Cards */}
            <div className="lg:col-span-7 space-y-3.5">
              {jobs.map((job) => {
                const isApplied = appliedJobIds.has(job.id);
                const isPreviewing = previewJob?.id === job.id;

                return (
                  <div
                    key={job.id}
                    onClick={() => setPreviewJob(job)}
                    className={`rounded-2xl border p-5 transition cursor-pointer ${
                      isPreviewing
                        ? 'border-indigo-500 bg-white shadow-lg shadow-indigo-500/10 ring-1 ring-indigo-500/30'
                        : 'border-slate-200 bg-white shadow-xs hover:border-indigo-300 hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="text-base font-extrabold text-slate-900 leading-snug">
                          {job.title}
                        </h2>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                            <Building2 className="h-3.5 w-3.5 text-indigo-500" />
                            {job.companyName || 'Hiring Organization'}
                          </span>
                          {job.isConfidential && (
                            <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 border border-amber-200">
                              Confidential
                            </span>
                          )}
                          <span>•</span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-slate-400" />
                            {job.location || 'Location Flexible'}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        {job.openToRemote && (
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                            Remote
                          </span>
                        )}
                        {job.maxSalaryLPA && (
                          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 border border-indigo-200">
                            ₹{job.minSalaryLPA ? `${job.minSalaryLPA}–` : ''}{job.maxSalaryLPA} LPA
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-medium">
                        <Briefcase className="h-3.5 w-3.5 text-slate-500" />
                        {job.minExperienceYears != null
                          ? `${job.minExperienceYears}–${job.maxExperienceYears || 'Open'} yrs`
                          : 'Exp: Unspecified'}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-medium capitalize">
                        <Clock className="h-3.5 w-3.5 text-slate-500" />
                        {(job.employmentType || 'full_time').replace('_', ' ')}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {job.openingsCount || 1} opening{(job.openingsCount || 1) > 1 ? 's' : ''}
                      </span>
                    </div>

                    <p className="mt-3 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {job.description}
                    </p>

                    {job.skills && job.skills.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {job.skills.slice(0, 5).map((sk, sIdx) => {
                          const isMandatory = sk.matchRule.startsWith('mandatory');
                          return (
                            <span
                              key={sIdx}
                              className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold ${
                                isMandatory
                                  ? 'bg-amber-50 text-amber-900 border border-amber-200'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {sk.skillName}
                              {isMandatory && <span className="ml-1 text-amber-600">*</span>}
                            </span>
                          );
                        })}
                        {job.skills.length > 5 && (
                          <span className="rounded-lg bg-slate-50 px-2 py-0.5 text-[11px] text-slate-400 font-medium">
                            +{job.skills.length - 5} more
                          </span>
                        )}
                      </div>
                    )}

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] font-medium text-slate-500">
                        {(() => {
                          const diffMs = Math.max(0, Date.now() - new Date(job.postedAt).getTime());
                          const mins = Math.floor(diffMs / 60000);
                          if (mins < 60) return mins <= 1 ? 'Just now' : `${mins} mins ago`;
                          const hrs = Math.floor(mins / 60);
                          if (hrs < 24) return `${hrs} hour${hrs > 1 ? 's' : ''} ago`;
                          const days = Math.floor(hrs / 24);
                          if (days === 1) return '1 day ago';
                          if (days < 7) return `${days} days ago`;
                          const weeks = Math.floor(days / 7);
                          if (days < 30) return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
                          const months = Math.floor(days / 30);
                          return `${months} month${months > 1 ? 's' : ''} ago`;
                        })()}
                      </span>
                      {isApplied ? (
                        <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Applied
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleApplyClick(job);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-1.5 text-xs font-bold text-white hover:bg-indigo-600 transition cursor-pointer"
                        >
                          {job.externalApplyUrl ? (
                            <>
                              Apply on Company Site <ExternalLink className="h-3.5 w-3.5" />
                            </>
                          ) : (
                            <>
                              Apply Now <ChevronRight className="h-3.5 w-3.5" />
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-4">
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
                  >
                    Previous
                  </button>
                  <span className="text-xs font-semibold text-slate-600">
                    Page {page} / {totalPages}
                  </span>
                  <button
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>

            {/* Right Column: Sticky Live Job Detail & Apply Preview */}
            {previewJob && (
              <div className="hidden lg:block lg:col-span-5 sticky top-20 rounded-2xl border border-slate-200 bg-white p-6 shadow-md space-y-5">
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                        Active Opening
                      </span>
                      {previewJob.openToRemote && (
                        <span className="rounded-md bg-cyan-50 px-2 py-0.5 text-[11px] font-bold text-cyan-800 border border-cyan-200">
                          Remote Option
                        </span>
                      )}
                    </div>
                    <h2 className="text-xl font-extrabold text-slate-900">{previewJob.title}</h2>
                    <p className="mt-1 text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5 text-indigo-500" />
                      {previewJob.companyName || 'Hiring Organization'} • {previewJob.location || 'Flexible'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">Experience</span>
                    <span className="font-bold text-slate-800">
                      {previewJob.minExperienceYears != null
                        ? `${previewJob.minExperienceYears} – ${previewJob.maxExperienceYears || 'Open'} Years`
                        : 'Unspecified'}
                    </span>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">Compensation</span>
                    <span className="font-bold text-slate-800">
                      {previewJob.maxSalaryLPA
                        ? `₹${previewJob.minSalaryLPA ? `${previewJob.minSalaryLPA} – ` : ''}${previewJob.maxSalaryLPA} LPA`
                        : 'Competitive / Undisclosed'}
                    </span>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Job Description
                  </h4>
                  <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 max-h-56 overflow-y-auto text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                    {previewJob.description}
                  </div>
                </div>

                {previewJob.skills && previewJob.skills.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5 text-indigo-500" /> Evaluated Skills
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {previewJob.skills.map((sk, idx) => {
                        const isMandatory = sk.matchRule.startsWith('mandatory');
                        return (
                          <span
                            key={idx}
                            className={`rounded-lg px-2.5 py-1 text-xs font-semibold border ${
                              isMandatory
                                ? 'bg-amber-50 text-amber-900 border-amber-200'
                                : 'bg-slate-50 text-slate-700 border-slate-200'
                            }`}
                          >
                            {sk.skillName} {isMandatory ? '(Mandatory)' : ''}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100">
                  {appliedJobIds.has(previewJob.id) ? (
                    <div className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-50 py-3 text-xs font-bold text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="h-4 w-4" /> Already Applied
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleApplyClick(previewJob)}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 py-3 text-sm font-bold text-white shadow-md hover:from-indigo-500 hover:to-cyan-500 transition cursor-pointer"
                    >
                      {previewJob.externalApplyUrl ? (
                        <>
                          <ExternalLink className="h-4 w-4" /> Apply on Company Career Website
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" /> Apply for this Role (Free)
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Application Confirmation Modal */}
        {selectedJob && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="relative w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl my-8">
              <button
                onClick={() => setSelectedJob(null)}
                className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="mb-4 pr-8">
                <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                  Apply to Requirement
                </span>
                <h2 className="mt-1.5 text-xl font-extrabold text-slate-900">{selectedJob.title}</h2>
                <p className="mt-1 text-xs text-slate-600">
                  {selectedJob.companyName || 'Hiring Organization'} • {selectedJob.location || 'Flexible'}
                </p>
              </div>

              {applicationSuccessMsg ? (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-5 text-center">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600 mb-2" />
                  <p className="text-sm font-bold text-emerald-900">{applicationSuccessMsg}</p>
                </div>
              ) : (
                <>
                  <div className="mb-4">
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Profile Visibility &amp; Consent for This Application:
                    </label>
                    <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                      <label className="flex items-start gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="consentScope"
                          checked={consentScope === 'requirement_only'}
                          onChange={() => setConsentScope('requirement_only')}
                          className="mt-0.5"
                        />
                        <span>
                          <strong>This requirement only</strong> — Share my profile &amp; resume only with this hiring agency for this opening.
                        </span>
                      </label>
                      <label className="flex items-start gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="consentScope"
                          checked={consentScope === 'public_to_agencies'}
                          onChange={() => setConsentScope('public_to_agencies')}
                          className="mt-0.5"
                        />
                        <span>
                          <strong>Also make searchable on Workezzy</strong> — Allow verified agencies on Workezzy to discover my profile for matching openings.
                        </span>
                      </label>
                    </div>
                  </div>
                  <div className="mb-5">
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Optional Note for Hiring Recruiter:
                    </label>
                    <textarea
                      rows={3}
                      value={applicationNotes}
                      onChange={(e) => setApplicationNotes(e.target.value)}
                      placeholder="Highlight relevant project deliverables or immediate availability..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                  {intelligentCreditsAvailable && consentScope === 'requirement_only' && (
                    <div className="mb-4 rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-xs text-slate-700">
                      <p>Optional intelligent application uses one JD customization and one application credit from your existing plan if you meet mandatory competencies. Shares only with this job's recruiter. Free manual application remains available.</p>
                      <button type="button" disabled={applying} onClick={handleIntelligentApplication} className="mt-2 rounded-lg bg-indigo-700 px-4 py-2 font-bold text-white disabled:opacity-50">Customize &amp; Apply (use 2 existing credits)</button>
                    </div>
                  )}
                  <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                    <button
                      onClick={() => setSelectedJob(null)}
                      className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleConfirmApplication}
                      disabled={applying}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-md hover:bg-emerald-700 disabled:opacity-50 transition cursor-pointer"
                    >
                      {applying ? (
                        'Submitting...'
                      ) : (
                        <>
                          <Send className="h-3.5 w-3.5" /> Confirm &amp; Submit Application (Free)
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BrowseJobs;
