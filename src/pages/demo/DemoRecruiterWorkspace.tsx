import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { demoApi, demoTokenStorage, DemoSkillInput } from '../../api/demoApi';
import { Modal } from '../../components/Modal';
import { GlobalLoadingModal } from '../../components/GlobalLoadingModal';
import {
  Sparkles,
  ShieldAlert,
  RotateCcw,
  Upload,
  Play,
  CheckCircle2,
  XCircle,
  FileText,
  Scale,
  Lock,
  Search,
  Building2,
  PhoneCall,
  Coins,
  Mail,
  Plus,
  Trash2,
  Clock,
  Check,
  Briefcase,
} from 'lucide-react';

const RULE_LABELS: Record<string, { label: string; badge: string }> = {
  mandatory_current_project: {
    label: 'Mandatory (Current Project)',
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  mandatory_current_or_previous: {
    label: 'Mandatory (Current or Previous)',
    badge: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  },
  preferred_current_or_previous: {
    label: 'Preferred Skill',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  additional_general: {
    label: 'General / Bonus',
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
  },
};

export const DemoRecruiterWorkspace: React.FC = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [matchingBusy, setMatchingBusy] = useState(false);
  const [analyzingBusy, setAnalyzingBusy] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [sampleJds, setSampleJds] = useState<any[]>([]);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [matchResults, setMatchResults] = useState<any[] | null>(null);
  const [disclosure, setDisclosure] = useState<string>(
    'SAMPLE DATA — Illustrative demo environment using 30 fictional candidate profiles.'
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Requirement editor state
  const [reqTitle, setReqTitle] = useState('');
  const [reqLocation, setReqLocation] = useState('Bengaluru');
  const [reqOpenToRemote, setReqOpenToRemote] = useState(true);
  const [reqMinExp, setReqMinExp] = useState(3);
  const [reqMaxExp, setReqMaxExp] = useState(8);
  const [reqDescription, setReqDescription] = useState('');
  const [reqSkills, setReqSkills] = useState<DemoSkillInput[]>([]);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillRule, setNewSkillRule] = useState<DemoSkillInput['matchRule']>(
    'mandatory_current_project'
  );

  // Custom JD upload modal
  const [isCustomJdOpen, setIsCustomJdOpen] = useState(false);
  const [customJdTitle, setCustomJdTitle] = useState('');
  const [customJdText, setCustomJdText] = useState('');
  const [customJdFile, setCustomJdFile] = useState<File | null>(null);

  // Browse / filter / compare state
  const [activeView, setActiveView] = useState<'matches' | 'browse'>('matches');
  const [stackFilter, setStackFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  // Sample CV modal
  const [cvModalData, setCvModalData] = useState<any | null>(null);

  // Lead / conversion modal
  const [leadAction, setLeadAction] = useState<
    'request_demo' | 'register_agency' | 'explore_pricing' | 'contact' | null
  >(null);
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadCompany, setLeadCompany] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadMessage, setLeadMessage] = useState('');
  const [leadConsent, setLeadConsent] = useState(false);
  const [leadBusy, setLeadBusy] = useState(false);
  const [leadSuccess, setLeadSuccess] = useState<string | null>(null);

  const syncRequirementForm = (reqObj: any) => {
    if (!reqObj) return;
    setReqTitle(reqObj.title || '');
    setReqLocation(reqObj.location || 'Bengaluru');
    setReqOpenToRemote(Boolean(reqObj.openToRemote));
    setReqMinExp(reqObj.minExperienceYears ?? 3);
    setReqMaxExp(reqObj.maxExperienceYears ?? 8);
    setReqDescription(reqObj.description || '');
    setReqSkills(Array.isArray(reqObj.skills) ? reqObj.skills : []);
  };

  const initDemoSession = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      let res;
      if (demoTokenStorage.get()) {
        try {
          res = await demoApi.getSession();
        } catch {
          demoTokenStorage.clear();
          res = await demoApi.startSession();
          if (res.data?.demoToken) demoTokenStorage.set(res.data.demoToken);
        }
      } else {
        res = await demoApi.startSession();
        if (res.data?.demoToken) demoTokenStorage.set(res.data.demoToken);
      }

      if (res?.data?.success) {
        setSession(res.data.session);
        setSampleJds(res.data.sampleJds || []);
        if (res.data.disclosure) setDisclosure(res.data.disclosure);
        syncRequirementForm(res.data.session?.activeRequirement);
      }

      const [candRes, matchRes] = await Promise.all([
        demoApi.getCandidates(),
        demoApi.runMatching(),
      ]);
      if (candRes.data?.success) setCandidates(candRes.data.candidates || []);
      if (matchRes.data?.success) setMatchResults(matchRes.data.matches || []);
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || 'Unable to initialize demo workspace.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    initDemoSession();
  }, []);

  const handleResetDemo = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const res = await demoApi.resetSession();
      if (res.data?.success) {
        setSession(res.data.session);
        syncRequirementForm(res.data.session?.activeRequirement);
        setCompareIds([]);
        const [candRes, matchRes] = await Promise.all([
          demoApi.getCandidates(),
          demoApi.runMatching(),
        ]);
        if (candRes.data?.success) setCandidates(candRes.data.candidates || []);
        if (matchRes.data?.success) setMatchResults(matchRes.data.matches || []);
      }
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || 'Failed to reset demo session.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSampleJd = async (sampleJdId: string) => {
    try {
      setMatchingBusy(true);
      setErrorMsg(null);
      const res = await demoApi.analyzeJdPreset(sampleJdId);
      if (res.data?.success) {
        setSession(res.data.session);
        syncRequirementForm(res.data.session?.activeRequirement);
        const matchRes = await demoApi.runMatching();
        if (matchRes.data?.success) {
          setMatchResults(matchRes.data.matches || []);
          setActiveView('matches');
        }
      }
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || 'Failed to load sample JD.');
    } finally {
      setMatchingBusy(false);
    }
  };

  const handleCustomJdSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setAnalyzingBusy(true);
      setErrorMsg(null);
      const res = await demoApi.analyzeCustomJd({
        title: customJdTitle,
        description: customJdText,
        file: customJdFile || undefined,
      });
      if (res.data?.success) {
        setSession(res.data.session);
        syncRequirementForm(res.data.session?.activeRequirement);
        setIsCustomJdOpen(false);
        setCustomJdTitle('');
        setCustomJdText('');
        setCustomJdFile(null);
        const matchRes = await demoApi.runMatching();
        if (matchRes.data?.success) {
          setMatchResults(matchRes.data.matches || []);
          setActiveView('matches');
        }
      }
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || 'Failed to analyze sample JD.');
    } finally {
      setAnalyzingBusy(false);
    }
  };

  const persistSkillsAndRunMatch = async (nextSkills: DemoSkillInput[]) => {
    try {
      setMatchingBusy(true);
      setErrorMsg(null);
      const putRes = await demoApi.updateRequirement({
        title: reqTitle,
        description: reqDescription,
        location: reqLocation,
        openToRemote: reqOpenToRemote,
        minExperienceYears: reqMinExp,
        maxExperienceYears: reqMaxExp,
        skills: nextSkills,
      });
      if (putRes.data?.success) {
        setSession(putRes.data.session);
      }
      const matchRes = await demoApi.runMatching();
      if (matchRes.data?.success) {
        setMatchResults(matchRes.data.matches || []);
        setSession((prev: any) =>
          prev
            ? {
                ...prev,
                quotas: {
                  ...prev.quotas,
                  matchRunsUsed: matchRes.data.matchRunsUsed,
                  matchRunsRemaining: matchRes.data.matchRunsRemaining,
                },
              }
            : prev
        );
        setActiveView('matches');
      }
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || 'Matching failed.');
    } finally {
      setMatchingBusy(false);
    }
  };

  const handleAddSkill = () => {
    const trimmed = newSkillName.trim();
    if (!trimmed) return;
    const next = [
      ...reqSkills.filter((s) => s.skillName.toLowerCase() !== trimmed.toLowerCase()),
      { skillName: trimmed, matchRule: newSkillRule, minYearsExperience: 1, weight: 8 },
    ];
    setReqSkills(next);
    setNewSkillName('');
  };

  const handleChangeSkillRule = (skillName: string, matchRule: DemoSkillInput['matchRule']) => {
    setReqSkills((prev) =>
      prev.map((s) => (s.skillName === skillName ? { ...s, matchRule } : s))
    );
  };

  const handleRemoveSkill = (skillName: string) => {
    setReqSkills((prev) => prev.filter((s) => s.skillName !== skillName));
  };

  const handleDecision = async (
    candidateId: string,
    status: 'shortlisted' | 'rejected' | 'pending'
  ) => {
    try {
      const res = await demoApi.setCandidateDecision(candidateId, status);
      if (res.data?.success) {
        if (res.data.session) setSession(res.data.session);
        setCandidates((prev) =>
          prev.map((c) => (c._id === candidateId ? { ...c, demoStatus: status } : c))
        );
        setMatchResults((prev) =>
          prev
            ? prev.map((m) =>
                m.candidate._id === candidateId
                  ? { ...m, candidate: { ...m.candidate, demoStatus: status } }
                  : m
              )
            : prev
        );
      }
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || 'Failed to update decision.');
    }
  };

  const handleOpenSampleCv = async (candidateId: string) => {
    try {
      const res = await demoApi.getSampleCv(candidateId);
      if (res.data?.success) {
        setCvModalData(res.data);
      }
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || 'Unable to load sample CV.');
    }
  };

  const toggleCompare = (candidateId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(candidateId)) return prev.filter((id) => id !== candidateId);
      if (prev.length >= 3) return [...prev.slice(1), candidateId];
      return [...prev, candidateId];
    });
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadAction) return;
    try {
      setLeadBusy(true);
      setLeadSuccess(null);
      const res = await demoApi.submitLead({
        actionType: leadAction,
        name: leadName,
        email: leadEmail,
        companyName: leadCompany,
        phone: leadPhone,
        message: leadMessage,
        consentGiven: leadConsent,
      });
      if (res.data?.success) {
        setLeadSuccess(res.data.message);
        setLeadName('');
        setLeadEmail('');
        setLeadCompany('');
        setLeadPhone('');
        setLeadMessage('');
        setLeadConsent(false);
      }
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || 'Failed to submit enquiry.');
    } finally {
      setLeadBusy(false);
    }
  };

  const filteredMatches = useMemo(() => {
    const list = matchResults || [];
    return list.filter((m) => {
      const c = m.candidate;
      if (stackFilter !== 'all' && c.stack.toLowerCase() !== stackFilter.toLowerCase()) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${c.fullName} ${c.currentTitle} ${c.currentCity} ${c.skills
          .map((s: any) => s.skillName)
          .join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [matchResults, stackFilter, searchQuery]);

  const filteredBrowse = useMemo(() => {
    return candidates.filter((c) => {
      if (stackFilter !== 'all' && c.stack.toLowerCase() !== stackFilter.toLowerCase()) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${c.fullName} ${c.currentTitle} ${c.currentCity} ${c.skills
          .map((s: any) => s.skillName)
          .join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [candidates, stackFilter, searchQuery]);

  const comparedItems = useMemo(() => {
    const source = matchResults || [];
    return compareIds
      .map((id) => source.find((m) => m.candidate._id === id))
      .filter(Boolean);
  }, [compareIds, matchResults]);

  if (loading) {
    return (
      <GlobalLoadingModal
        isOpen={true}
        context="jobs"
        title="Launching Isolated Recruiter Demo..."
        subtitle="Preparing 30 fictional sample candidate profiles across Java, Python, React, DevOps & QA"
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <GlobalLoadingModal
        isOpen={matchingBusy || analyzingBusy}
        context={analyzingBusy ? 'resume' : 'jobs'}
        title={
          analyzingBusy
            ? 'Analyzing Sample Job Description...'
            : 'Running Workezzy Project-Evidence Matching...'
        }
      />

      {/* Top Sample Data Disclosure Banner */}
      <div className="bg-gradient-to-r from-[#080d1e] via-indigo-950 to-emerald-950 text-white border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5 text-xs">
            <span className="shrink-0 rounded-full bg-amber-400/20 border border-amber-300/40 px-2.5 py-0.5 font-extrabold text-amber-300 tracking-wide">
              SAMPLE DATA MODE
            </span>
            <span className="text-slate-200">{disclosure}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {session?.expiresAt && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-medium text-cyan-200">
                <Clock className="h-3.5 w-3.5" />
                Session active
              </span>
            )}
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white hover:bg-white/20 transition cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Demo
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">
        {errorMsg && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 flex items-center justify-between">
            <span>{errorMsg}</span>
            <button onClick={() => setErrorMsg(null)} className="font-bold underline ml-3">
              Dismiss
            </button>
          </div>
        )}

        {/* Simulated Recruiter Dashboard KPIs + Guided Walkthrough */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  Interactive Recruiter Demo Workspace
                </h1>
                <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                  Simulated Sandbox
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Test Workezzy&apos;s genuine project-evidence matching engine on 30 fictional profiles before registering your agency.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setLeadSuccess(null);
                  setLeadAction('request_demo');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700 transition shadow-sm cursor-pointer"
              >
                <PhoneCall className="h-3.5 w-3.5" /> Request Personal Demo
              </button>
              <button
                type="button"
                onClick={() => navigate('/agency/login')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition shadow-sm cursor-pointer"
              >
                <Building2 className="h-3.5 w-3.5" /> Register Agency
              </button>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[11px] font-semibold text-slate-500">Sample Pool</p>
              <p className="text-lg font-extrabold text-slate-900">
                {session?.dashboardStats?.totalSampleCandidates ?? 30} Profiles
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
              <p className="text-[11px] font-semibold text-emerald-700">Shortlisted</p>
              <p className="text-lg font-extrabold text-emerald-900">
                {session?.dashboardStats?.shortlistedCount ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3">
              <p className="text-[11px] font-semibold text-rose-700">Rejected</p>
              <p className="text-lg font-extrabold text-rose-900">
                {session?.dashboardStats?.rejectedCount ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3">
              <p className="text-[11px] font-semibold text-indigo-700">AI JD Quota Left</p>
              <p className="text-lg font-extrabold text-indigo-900">
                {session?.quotas?.aiAnalysesRemaining ?? 5} / {session?.quotas?.aiAnalysesMax ?? 5}
              </p>
            </div>
            <div className="rounded-xl border border-cyan-200 bg-cyan-50/70 p-3">
              <p className="text-[11px] font-semibold text-cyan-800">Match Runs Left</p>
              <p className="text-lg font-extrabold text-cyan-950">
                {session?.quotas?.matchRunsRemaining ?? 25} / {session?.quotas?.matchRunsMax ?? 25}
              </p>
            </div>
          </div>
        </div>

        {/* Main 2-Column Interactive Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Sample JD & 3-Tier Skill Configurator */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-sm font-extrabold text-slate-900">
                  1. Choose or Upload Sample JD
                </h2>
                <button
                  type="button"
                  onClick={() => setIsCustomJdOpen(true)}
                  className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                >
                  <Upload className="h-3 w-3" /> Upload Custom JD
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 mb-4">
                {sampleJds.map((jd) => {
                  const active = reqTitle === jd.title;
                  return (
                    <button
                      key={jd.id}
                      type="button"
                      onClick={() => handleSelectSampleJd(jd.id)}
                      className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold border transition cursor-pointer ${
                        active
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {jd.stack}: {jd.title.split(' ')[0]} {jd.title.split(' ')[1]}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-3 border-t border-slate-100 pt-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Active Requirement Title
                  </label>
                  <input
                    type="text"
                    value={reqTitle}
                    onChange={(e) => setReqTitle(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">City</label>
                    <input
                      type="text"
                      value={reqLocation}
                      onChange={(e) => setReqLocation(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Min Exp</label>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={reqMinExp}
                      onChange={(e) => setReqMinExp(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Max Exp</label>
                    <input
                      type="number"
                      min={1}
                      max={25}
                      value={reqMaxExp}
                      onChange={(e) => setReqMaxExp(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 2. 3-Tier Project-Evidence Skill Rules */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-sm font-extrabold text-slate-900 mb-1">
                2. Configure Project-Evidence Skill Rules
              </h2>
              <p className="text-[11px] text-slate-500 mb-3">
                Toggle between active current-project execution, prior project evidence, or preferred skills.
              </p>

              <div className="space-y-2 mb-4">
                {reqSkills.map((sk) => (
                  <div
                    key={sk.skillName}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                  >
                    <span className="text-xs font-bold text-slate-900 truncate">{sk.skillName}</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <select
                        value={sk.matchRule}
                        onChange={(e) =>
                          handleChangeSkillRule(
                            sk.skillName,
                            e.target.value as DemoSkillInput['matchRule']
                          )
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700"
                      >
                        <option value="mandatory_current_project">Mandatory (Current)</option>
                        <option value="mandatory_current_or_previous">Mandatory (Curr/Prev)</option>
                        <option value="preferred_current_or_previous">Preferred</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(sk.skillName)}
                        className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                        title="Remove skill"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Skill Row */}
              <div className="flex flex-col sm:flex-row gap-2 mb-4">
                <input
                  type="text"
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                  placeholder="Add skill (e.g. Kafka, Docker)"
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                />
                <select
                  value={newSkillRule}
                  onChange={(e) => setNewSkillRule(e.target.value as DemoSkillInput['matchRule'])}
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                >
                  <option value="mandatory_current_project">Mandatory (Current)</option>
                  <option value="mandatory_current_or_previous">Mandatory (Curr/Prev)</option>
                  <option value="preferred_current_or_previous">Preferred</option>
                </select>
                <button
                  type="button"
                  onClick={handleAddSkill}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-200 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>

              <button
                type="button"
                onClick={() => persistSkillsAndRunMatch(reqSkills)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 py-2.5 text-xs font-extrabold text-white hover:from-indigo-700 hover:to-emerald-700 transition shadow-md cursor-pointer"
              >
                <Play className="h-4 w-4" /> Run Workezzy AI Matching Engine
              </button>
            </div>

            {/* Restricted Operations Notice */}
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900">
              <div className="flex items-center gap-2 font-bold mb-1.5">
                <Lock className="h-4 w-4 text-amber-700" />
                Production Actions Disabled in Demo Mode
              </div>
              <p className="text-[11px] leading-relaxed text-amber-800">
                Contact detail reveals, real CV downloads, candidate outreach, Razorpay/wallet billing, and live job publishing are disabled and blocked on the backend.
              </p>
            </div>
          </div>

          {/* Right Column: Matching Results & Sample Candidate Browser */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveView('matches')}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                      activeView === 'matches'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    AI Match Results ({filteredMatches.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveView('browse')}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                      activeView === 'browse'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    Browse All 30 Profiles ({filteredBrowse.length})
                  </button>
                </div>

                {compareIds.length >= 2 && (
                  <button
                    type="button"
                    onClick={() => setIsCompareOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 transition cursor-pointer"
                  >
                    <Scale className="h-3.5 w-3.5 text-cyan-400" />
                    Compare ({compareIds.length})
                  </button>
                )}
              </div>

              {/* Stack & Search Filter Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 border-b border-slate-100 mb-4">
                <div className="flex flex-wrap gap-1.5">
                  {['all', 'Java', 'Python', 'React', 'DevOps', 'QA'].map((stk) => (
                    <button
                      key={stk}
                      type="button"
                      onClick={() => setStackFilter(stk)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border transition cursor-pointer ${
                        stackFilter.toLowerCase() === stk.toLowerCase()
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {stk === 'all' ? 'All Stacks' : stk}
                    </button>
                  ))}
                </div>
                <div className="relative sm:w-56">
                  <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter by name or skill..."
                    className="w-full rounded-lg border border-slate-200 pl-8 pr-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Candidate Cards */}
              <div className="space-y-3">
                {(activeView === 'matches' ? filteredMatches : filteredBrowse).map((item: any) => {
                  const cand = activeView === 'matches' ? item.candidate : item;
                  const score = activeView === 'matches' ? item.overallScore : null;
                  const mandatoryPassed = activeView === 'matches' ? item.mandatoryPassed : null;
                  const isCompared = compareIds.includes(cand._id);

                  return (
                    <div
                      key={cand._id}
                      className="rounded-xl border border-slate-200 bg-white p-4 hover:border-indigo-200 transition"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-extrabold text-slate-900">{cand.fullName}</h3>
                            <span className="rounded bg-amber-100 border border-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                              SAMPLE DATA
                            </span>
                            <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                              {cand.stack}
                            </span>
                            {cand.demoStatus === 'shortlisted' && (
                              <span className="rounded-full bg-emerald-100 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                                SHORTLISTED
                              </span>
                            )}
                            {cand.demoStatus === 'rejected' && (
                              <span className="rounded-full bg-rose-100 border border-rose-200 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                                REJECTED
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600">
                            {cand.currentTitle} • {cand.totalExperienceYears} yrs • {cand.currentCity} • Notice:{' '}
                            {cand.noticePeriodDays === 0 ? 'Immediate' : `${cand.noticePeriodDays}d`}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            Contact masked ({cand.maskedEmail}) — reveals disabled in Demo Mode
                          </p>
                        </div>

                        {score !== null && (
                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold border ${
                                mandatoryPassed
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-rose-50 text-rose-700 border-rose-200'
                              }`}
                            >
                              {mandatoryPassed ? (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              ) : (
                                <XCircle className="h-3.5 w-3.5" />
                              )}
                              {mandatoryPassed ? 'Mandatory Met' : 'Missing Mandatory'}
                            </span>
                            <span className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-extrabold text-white">
                              {score}% Match
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Project Evidence Breakdown (when in AI Match view) */}
                      {activeView === 'matches' && Array.isArray(item.skillMatches) && (
                        <div className="mt-3 rounded-lg bg-slate-50 border border-slate-100 p-3 space-y-1.5">
                          <p className="text-[11px] font-bold text-slate-700">
                            Project-Evidence Breakdown (Illustrative):
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {item.skillMatches.map((sm: any) => {
                              const isMatched = Boolean(sm.ruleSatisfied ?? sm.passed);
                              return (
                                <span
                                  key={sm.skillName}
                                  title={sm.reason || sm.explanation}
                                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                                    isMatched
                                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                      : 'bg-rose-50 text-rose-700 border-rose-200'
                                  }`}
                                >
                                  {isMatched ? '✓' : '✕'} {sm.skillName} ({sm.candidateCategory || 'missing'})
                                </span>
                              );
                            })}
                          </div>
                          {item.matchingExplanation && (
                            <p className="text-[11px] text-slate-600 leading-relaxed">
                              {item.matchingExplanation}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Action Row */}
                      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenSampleCv(cand._id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                          >
                            <FileText className="h-3.5 w-3.5 text-indigo-600" /> Sample CV
                          </button>
                          {activeView === 'matches' && (
                            <button
                              type="button"
                              onClick={() => toggleCompare(cand._id)}
                              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer ${
                                isCompared
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                              }`}
                            >
                              <Scale className="h-3.5 w-3.5" />
                              {isCompared ? 'Comparing' : 'Compare'}
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              handleDecision(
                                cand._id,
                                cand.demoStatus === 'shortlisted' ? 'pending' : 'shortlisted'
                              )
                            }
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold border transition cursor-pointer ${
                              cand.demoStatus === 'shortlisted'
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                            }`}
                          >
                            <Check className="h-3.5 w-3.5" />
                            {cand.demoStatus === 'shortlisted' ? 'Shortlisted' : 'Shortlist'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleDecision(
                                cand._id,
                                cand.demoStatus === 'rejected' ? 'pending' : 'rejected'
                              )
                            }
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold border transition cursor-pointer ${
                              cand.demoStatus === 'rejected'
                                ? 'bg-rose-600 text-white border-rose-600'
                                : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
                            }`}
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            {cand.demoStatus === 'rejected' ? 'Rejected' : 'Reject'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Conversion CTA Strip */}
        <div className="mt-8 rounded-2xl bg-gradient-to-r from-[#080d1e] via-indigo-950 to-slate-900 p-6 sm:p-8 text-white shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 px-3 py-1 text-[11px] font-bold text-cyan-300">
                <Sparkles className="h-3.5 w-3.5" /> Ready to hire on verified project evidence?
              </span>
              <h2 className="mt-2 text-xl sm:text-2xl font-extrabold">
                Bring Workezzy Intelligence to your live recruitment pipeline
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-300 max-w-2xl">
                Go live with real candidate pools, full CV access upon reveal, automated Job Assist pipelines, and multi-recruiter agency workspaces.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setLeadSuccess(null);
                  setLeadAction('request_demo');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-cyan-400 transition cursor-pointer"
              >
                <PhoneCall className="h-4 w-4" /> Request Personal Demo
              </button>
              <button
                type="button"
                onClick={() => navigate('/agency/login')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 transition cursor-pointer"
              >
                <Building2 className="h-4 w-4" /> Register Agency
              </button>
              <button
                type="button"
                onClick={() => {
                  setLeadSuccess(null);
                  setLeadAction('explore_pricing');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20 transition cursor-pointer"
              >
                <Coins className="h-4 w-4" /> Explore Pricing
              </button>
              <button
                type="button"
                onClick={() => {
                  setLeadSuccess(null);
                  setLeadAction('contact');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20 transition cursor-pointer"
              >
                <Mail className="h-4 w-4" /> Contact Workezzy
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Sample JD Modal */}
      <Modal
        isOpen={isCustomJdOpen}
        onClose={() => setIsCustomJdOpen(false)}
        title="Upload or Paste Sample Job Description"
        subtitle="Parsed safely in your isolated demo session (quota-limited)"
      >
        <form onSubmit={handleCustomJdSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Role Title (Optional)</label>
            <input
              type="text"
              value={customJdTitle}
              onChange={(e) => setCustomJdTitle(e.target.value)}
              placeholder="e.g. Senior React Frontend Engineer"
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Paste Sample JD Text</label>
            <textarea
              rows={5}
              value={customJdText}
              onChange={(e) => setCustomJdText(e.target.value)}
              placeholder="Paste sample job requirements, tech stack, and experience..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Or Upload Sample JD (.txt, .pdf, .docx)</label>
            <input
              type="file"
              accept=".txt,.pdf,.docx"
              onChange={(e) => setCustomJdFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-slate-600"
            />
          </div>
          <button
            type="submit"
            disabled={analyzingBusy}
            className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer"
          >
            {analyzingBusy ? 'Analyzing...' : 'Extract Skills & Run Demo Match'}
          </button>
        </form>
      </Modal>

      {/* Fictional Sample CV Modal */}
      <Modal
        isOpen={Boolean(cvModalData)}
        onClose={() => setCvModalData(null)}
        title={cvModalData?.cvDocument?.header?.fullName || 'Sample Candidate CV'}
        subtitle={cvModalData?.watermark || 'SAMPLE DATA — FICTIONAL DEMO PROFILE'}
      >
        {cvModalData?.cvDocument && (
          <div className="space-y-4 text-xs text-slate-700 max-h-[70vh] overflow-y-auto pr-1">
            <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 font-bold text-amber-800">
              {cvModalData.watermark}
            </div>
            <div>
              <p className="font-extrabold text-sm text-slate-900">
                {cvModalData.cvDocument.header.title}
              </p>
              <p className="text-slate-500">
                {cvModalData.cvDocument.header.location} • Notice:{' '}
                {cvModalData.cvDocument.header.noticePeriod}
              </p>
              <p className="text-slate-400 font-mono mt-0.5">
                {cvModalData.cvDocument.header.email} • {cvModalData.cvDocument.header.phone}
              </p>
            </div>
            <div>
              <p className="font-bold text-slate-900 mb-1">Summary</p>
              <p className="leading-relaxed">{cvModalData.cvDocument.summary}</p>
            </div>
            <div>
              <p className="font-bold text-slate-900 mb-1.5">Project Experience</p>
              <div className="space-y-2.5">
                {cvModalData.cvDocument.experience.map((exp: any, idx: number) => (
                  <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">
                        {exp.project} — {exp.company}
                      </span>
                      <span className="text-[10px] font-bold rounded bg-indigo-50 text-indigo-700 px-2 py-0.5">
                        {exp.isCurrent ? 'Current Project' : 'Previous Project'} ({exp.durationMonths}m)
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-0.5">{exp.role}</p>
                    <ul className="list-disc pl-4 mt-1.5 space-y-0.5 text-[11px] text-slate-700">
                      {exp.responsibilities.map((r: string, i: number) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
            {cvModalData.cvDocument.education?.length > 0 && (
              <div>
                <p className="font-bold text-slate-900 mb-1">Education</p>
                {cvModalData.cvDocument.education.map((ed: any, idx: number) => (
                  <p key={idx}>
                    {ed.degree} in {ed.fieldOfStudy} — {ed.institution} ({ed.graduationYear})
                  </p>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Side-by-Side Candidate Comparison Modal */}
      <Modal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        title="Side-by-Side Sample Candidate Comparison"
        subtitle="Comparing project-evidence match scores across selected demo profiles"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          {comparedItems.map((m: any) => (
            <div key={m.candidate._id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
              <div>
                <p className="font-extrabold text-slate-900">{m.candidate.fullName}</p>
                <p className="text-[11px] text-slate-600">{m.candidate.currentTitle}</p>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-indigo-700 text-sm">{m.overallScore}% Match</span>
                <span className="text-[10px] font-bold">
                  {m.mandatoryPassed ? '✓ Mandatory Met' : '✕ Missing Mandatory'}
                </span>
              </div>
              <p className="text-[11px] text-slate-600">
                Exp: {m.candidate.totalExperienceYears} yrs • Notice:{' '}
                {m.candidate.noticePeriodDays === 0 ? 'Immediate' : `${m.candidate.noticePeriodDays}d`}
              </p>
              <div className="space-y-1 pt-1 border-t border-slate-200">
                {m.skillMatches.map((sm: any) => {
                  const isMatched = Boolean(sm.ruleSatisfied ?? sm.passed);
                  return (
                    <div key={sm.skillName} className="flex items-center justify-between text-[10px]">
                      <span className="font-semibold">{sm.skillName}</span>
                      <span className={isMatched ? 'text-emerald-700 font-bold' : 'text-rose-600 font-bold'}>
                        {isMatched ? sm.candidateCategory : sm.candidateCategory || 'missing'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </Modal>

      {/* Lead Capture & Conversion Modal */}
      <Modal
        isOpen={Boolean(leadAction)}
        onClose={() => setLeadAction(null)}
        title={
          leadAction === 'explore_pricing'
            ? 'Explore Workezzy Agency Pricing'
            : leadAction === 'contact'
            ? 'Contact Workezzy Team'
            : 'Request a Personalized Agency Demo'
        }
        subtitle="Share your details and our team will reach out with tailored onboarding"
      >
        {leadAction === 'explore_pricing' && (
          <div className="mb-4 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 text-xs text-slate-700 space-y-1">
            <p className="font-bold text-indigo-900 flex items-center gap-1.5">
              <Briefcase className="h-3.5 w-3.5" /> Transparent Pay-Per-Slot Agency Pricing
            </p>
            <p>• Free Job Postings: ₹0 (Unlimited direct candidate applications)</p>
            <p>• AI Requirement Slot (30 days): ₹2,500 + GST</p>
            <p>• Profile Reveal Packages: ₹999 (30 reveals) / ₹1,260 (50 reveals)</p>
          </div>
        )}

        {leadSuccess ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
            {leadSuccess}
          </div>
        ) : (
          <form onSubmit={handleLeadSubmit} className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Your Name *</label>
                <input
                  required
                  type="text"
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Work Email *</label>
                <input
                  required
                  type="email"
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Agency / Company *</label>
                <input
                  required
                  type="text"
                  value={leadCompany}
                  onChange={(e) => setLeadCompany(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Phone (Optional)</label>
                <input
                  type="tel"
                  value={leadPhone}
                  onChange={(e) => setLeadPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Hiring Focus / Message</label>
              <textarea
                rows={3}
                value={leadMessage}
                onChange={(e) => setLeadMessage(e.target.value)}
                placeholder="Tell us about your team size or monthly hiring volume..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <label className="flex items-start gap-2 text-[11px] text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={leadConsent}
                onChange={(e) => setLeadConsent(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                I consent to Workezzy contacting me regarding agency onboarding, pricing, or a personalized product walkthrough.
              </span>
            </label>
            <button
              type="submit"
              disabled={leadBusy || !leadConsent}
              className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
            >
              {leadBusy ? 'Submitting...' : 'Submit Enquiry'}
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
};
