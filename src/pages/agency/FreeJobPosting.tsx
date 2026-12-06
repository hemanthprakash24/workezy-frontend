import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { agencyApi } from '../../api/agencyApi';
import { LocationCombobox } from '../../components/LocationCombobox';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  CheckCircle2,
  ExternalLink,
  Globe,
  Megaphone,
  UploadCloud,
} from 'lucide-react';

export const FreeJobPosting: React.FC = () => {
  const navigate = useNavigate();

  const [clients, setClients] = useState<any[]>([]);
  const [clientMode, setClientMode] = useState<'existing' | 'custom' | 'confidential'>('existing');
  const [clientId, setClientId] = useState('');
  const [customCompanyName, setCustomCompanyName] = useState('');

  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [workMode, setWorkMode] = useState<'onsite' | 'remote' | 'hybrid' | 'unspecified'>('unspecified');
  const [employmentType, setEmploymentType] = useState<'full_time' | 'contract' | 'any'>('full_time');
  const [minExp, setMinExp] = useState<string>('');
  const [maxExp, setMaxExp] = useState<string>('');
  const [minSalaryLPA, setMinSalaryLPA] = useState<string>('');
  const [maxSalaryLPA, setMaxSalaryLPA] = useState<string>('');
  const [noticePeriodMax, setNoticePeriodMax] = useState<string>('');
  const [openingsCount, setOpeningsCount] = useState<number>(1);
  const [shiftRequirements, setShiftRequirements] = useState('');
  const [workingDays, setWorkingDays] = useState('');
  const [externalApplyUrl, setExternalApplyUrl] = useState('');
  const [description, setDescription] = useState('');

  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    agencyApi
      .getClients()
      .then((res) => {
        if (res.data.success && Array.isArray(res.data.clients) && res.data.clients.length > 0) {
          setClients(res.data.clients);
          setClientId(res.data.clients[0]._id);
        }
      })
      .catch(() => {});
  }, []);

  const handleJdUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      setUploadingFile(true);
      const fd = new FormData();
      fd.append('jdFile', file);
      fd.append('analyzeNow', 'false');
      const res = await agencyApi.uploadJd(fd);
      if (res.data.success) {
        setUploadedFileName(file.name);
        setDescription(res.data.extractedText || '');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to read JD document.');
    } finally {
      setUploadingFile(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !description.trim()) {
      setError('Job Title and Job Description are required.');
      return;
    }

    if (externalApplyUrl.trim() && !/^https?:\/\/\S+/i.test(externalApplyUrl.trim())) {
      setError('Company career website link must start with http:// or https://');
      return;
    }

    try {
      setSubmitting(true);
      const isConfidential = clientMode === 'confidential';
      const res = await agencyApi.createFreePosting({
        clientId: clientMode === 'existing' ? clientId : null,
        clientDisclosureMode: isConfidential ? 'confidential' : 'named',
        isConfidential,
        companyName: clientMode === 'custom' ? customCompanyName.trim() : undefined,
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
        workMode,
        openToRemote: workMode === 'remote' || workMode === 'hybrid',
        employmentType,
        minExperienceYears: minExp === '' ? null : Number(minExp),
        maxExperienceYears: maxExp === '' ? null : Number(maxExp),
        minSalaryLPA: minSalaryLPA === '' ? undefined : Number(minSalaryLPA),
        maxSalaryLPA: maxSalaryLPA === '' ? undefined : Number(maxSalaryLPA),
        noticePeriodDaysMax: noticePeriodMax === '' ? undefined : Number(noticePeriodMax),
        openingsCount,
        shiftRequirements: shiftRequirements.trim() || undefined,
        workingDays: workingDays.trim() || undefined,
        externalApplyUrl: externalApplyUrl.trim() || undefined,
      });

      if (res.data.success) {
        alert('Free job posting published! Candidates can now view it and apply.');
        navigate('/agency');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to publish job posting.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
      <button
        onClick={() => navigate('/agency')}
        className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 mb-4"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Dashboard
      </button>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <Megaphone className="h-4 w-4" />
              </span>
              <h1 className="text-xl font-bold text-slate-900">Post Free Job Opening</h1>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                ₹0 • No Slot Required
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Publish a free job opening for candidates to view and apply directly (or via your external career link). Need instant AI project-evidence shortlisting?{' '}
              <button
                type="button"
                onClick={() => navigate('/agency/requirements/new')}
                className="font-semibold text-indigo-600 hover:underline cursor-pointer"
              >
                Upgrade to a Requirement Slot anytime
              </button>
              .
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Company, Title, Career Link & JD */}
          <div className="lg:col-span-7 space-y-5">
            {/* Company / Client Name */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-indigo-600" /> Hiring Company / Client Name
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { id: 'existing', label: 'Select Saved Client' },
                  { id: 'custom', label: 'Enter Company Name' },
                  { id: 'confidential', label: 'Confidential (Agency Name)' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setClientMode(m.id as any)}
                    className={`rounded-lg border p-2 text-xs font-semibold transition cursor-pointer ${
                      clientMode === m.id
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {clientMode === 'existing' && (
                <select
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs"
                >
                  <option value="">-- Select Client --</option>
                  {clients.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.clientName} ({c.industry || 'General'})
                    </option>
                  ))}
                </select>
              )}
              {clientMode === 'custom' && (
                <input
                  type="text"
                  value={customCompanyName}
                  onChange={(e) => setCustomCompanyName(e.target.value)}
                  placeholder="Enter company name (e.g. Acme Technologies)"
                  className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs"
                />
              )}
            </div>

            {/* Job Title */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Job Title / Designation <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Customer Service Executive, Senior React Developer"
                className="w-full rounded-xl border border-slate-300 p-2.5 text-sm font-semibold"
                required
              />
            </div>

            {/* External Career Website Link */}
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-1.5">
              <label className="text-xs font-bold text-indigo-950 flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-indigo-600" />
                Company Career Website / External Apply Link (Optional)
              </label>
              <p className="text-[11px] text-slate-600">
                If provided, when candidates click <strong>Apply</strong> on this job, they will be redirected to this URL.
              </p>
              <div className="relative">
                <ExternalLink className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="url"
                  value={externalApplyUrl}
                  onChange={(e) => setExternalApplyUrl(e.target.value)}
                  placeholder="https://careers.company.com/jobs/12345"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs"
                />
              </div>
            </div>

            {/* Full Job Description (with optional PDF/DOCX text reader) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">
                  Full Job Description <span className="text-rose-600">*</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100">
                  <UploadCloud className="h-3.5 w-3.5 text-indigo-600" />
                  {uploadingFile ? 'Reading...' : 'Import from PDF / DOC / DOCX'}
                  <input type="file" accept=".pdf,.doc,.docx" onChange={handleJdUpload} className="hidden" />
                </label>
              </div>
              {uploadedFileName && (
                <div className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Imported from: {uploadedFileName}
                </div>
              )}
              <textarea
                rows={10}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Paste or type the complete job description, responsibilities, qualifications, and perks..."
                className="w-full rounded-xl border border-slate-300 p-3 text-xs font-mono"
                required
              />
            </div>
          </div>

          {/* Right Column: Job Details */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <Briefcase className="h-3.5 w-3.5 text-indigo-600" /> Job Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Location (Search or Select):</label>
                <LocationCombobox
                  value={location}
                  onChange={setLocation}
                  placeholder="Type to search or select location (e.g. Bengaluru, Chennai, Remote)..."
                  className="w-full rounded-xl border border-slate-300 bg-white p-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Work Mode:</label>
                <select
                  value={workMode}
                  onChange={(e) => setWorkMode(e.target.value as any)}
                  className="w-full rounded-xl border border-slate-300 bg-white p-2 text-xs"
                >
                  <option value="unspecified">Unspecified</option>
                  <option value="onsite">Work From Office</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="remote">Remote / WFH</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Employment Type:</label>
                <select
                  value={employmentType}
                  onChange={(e) => setEmploymentType(e.target.value as any)}
                  className="w-full rounded-xl border border-slate-300 bg-white p-2 text-xs"
                >
                  <option value="full_time">Full-Time</option>
                  <option value="contract">Contract</option>
                  <option value="any">Any</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Min Exp (Yrs):</label>
                <input
                  type="number"
                  min={0}
                  value={minExp}
                  onChange={(e) => setMinExp(e.target.value)}
                  placeholder="e.g. 1"
                  className="w-full rounded-xl border border-slate-300 bg-white p-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Max Exp (Yrs):</label>
                <input
                  type="number"
                  min={0}
                  value={maxExp}
                  onChange={(e) => setMaxExp(e.target.value)}
                  placeholder="e.g. 5"
                  className="w-full rounded-xl border border-slate-300 bg-white p-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Min Salary (LPA):</label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={minSalaryLPA}
                  onChange={(e) => setMinSalaryLPA(e.target.value)}
                  placeholder="Optional"
                  className="w-full rounded-xl border border-slate-300 bg-white p-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Max Salary (LPA):</label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={maxSalaryLPA}
                  onChange={(e) => setMaxSalaryLPA(e.target.value)}
                  placeholder="Optional"
                  className="w-full rounded-xl border border-slate-300 bg-white p-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Notice Period:</label>
                <select
                  value={noticePeriodMax}
                  onChange={(e) => setNoticePeriodMax(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white p-2 text-xs"
                >
                  <option value="">Any / Unspecified</option>
                  <option value="0">Immediate Joiner (0 Days)</option>
                  <option value="15">15 Days or less</option>
                  <option value="30">30 Days or less</option>
                  <option value="60">60 Days or less</option>
                  <option value="90">90 Days or less</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Openings:</label>
                <input
                  type="number"
                  min={1}
                  value={openingsCount}
                  onChange={(e) => setOpeningsCount(parseInt(e.target.value, 10) || 1)}
                  className="w-full rounded-xl border border-slate-300 bg-white p-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Shift:</label>
                <input
                  type="text"
                  value={shiftRequirements}
                  onChange={(e) => setShiftRequirements(e.target.value)}
                  placeholder="e.g. Day Shift, Rotational"
                  className="w-full rounded-xl border border-slate-300 bg-white p-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Working Days:</label>
                <input
                  type="text"
                  value={workingDays}
                  onChange={(e) => setWorkingDays(e.target.value)}
                  placeholder="e.g. 5 days working"
                  className="w-full rounded-xl border border-slate-300 bg-white p-2 text-xs"
                />
              </div>
            </div>

            <div className="sticky bottom-0 z-20 -mx-6 sm:-mx-8 px-6 sm:px-8 py-4 mt-6 border-t border-slate-200 bg-white/95 backdrop-blur rounded-b-2xl flex items-center justify-end gap-3 shadow-[0_-4px_12px_-4px_rgba(15,23,42,0.06)]">
              <button
                type="button"
                onClick={() => navigate('/agency')}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || !title.trim() || !description.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
              >
                <Megaphone className="h-4 w-4" />
                {submitting ? 'Publishing...' : 'Publish Free Job Opening'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
