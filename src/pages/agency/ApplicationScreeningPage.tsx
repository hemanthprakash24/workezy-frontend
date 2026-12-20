import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, ExternalLink, Link2, RefreshCw, Sparkles, AlertCircle } from 'lucide-react';
import { HireSmartSidebar } from '../../components/HireSmartSidebar';
import { agencyApi } from '../../api/agencyApi';

type RequirementRow = {
  _id: string;
  title?: string;
  roleTitle?: string;
  clientName?: string;
  clientId?: { name?: string } | string;
  status?: string;
  isPublic?: boolean;
  publicShareSlug?: string;
  totalApplications?: number;
  pendingScreeningCount?: number;
};

type ApplicationRow = {
  _id: string;
  candidateName?: string;
  email?: string;
  screeningStatus?: string;
  matchPercentage?: number;
  mandatoryMet?: boolean;
  relevantExperienceYears?: number;
  matchedSkills?: string[];
  createdAt?: string;
};

export const ApplicationScreeningPage: React.FC = () => {
  const [requirements, setRequirements] = useState<RequirementRow[]>([]);
  const [selectedReqId, setSelectedReqId] = useState<string>('');
  const [applications, setApplications] = useState<ApplicationRow[]>([]);
  const [credits, setCredits] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [appsLoading, setAppsLoading] = useState(false);
  const [screeningBusy, setScreeningBusy] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadWorkspace = async () => {
    setLoading(true);
    setError('');
    try {
      const [reqRes, credRes] = await Promise.all([
        agencyApi.getRequirements(),
        agencyApi.getCreditsSummary(),
      ]);
      const reqPayload = reqRes?.data || reqRes;
      const credPayload = credRes?.data || credRes;
      const rows: RequirementRow[] = reqPayload?.requirements || reqPayload?.data || [];
      setRequirements(rows);
      setCredits(
        Number(
          credPayload?.screeningCreditsRemaining ??
            credPayload?.availableScreeningCredits ??
            credPayload?.screeningBalance ??
            0
        )
      );
      if (rows.length > 0 && !selectedReqId) {
        setSelectedReqId(rows[0]._id);
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to load Application Screening workspace.');
    } finally {
      setLoading(false);
    }
  };

  const loadApplications = async (reqId: string) => {
    if (!reqId) {
      setApplications([]);
      return;
    }
    setAppsLoading(true);
    try {
      const res = await agencyApi.getRequirementApplications(reqId);
      const payload = res?.data || res;
      setApplications(payload?.applications || payload?.data || []);
    } catch {
      setApplications([]);
    } finally {
      setAppsLoading(false);
    }
  };

  useEffect(() => {
    void loadWorkspace();
  }, []);

  useEffect(() => {
    if (selectedReqId) {
      void loadApplications(selectedReqId);
    }
  }, [selectedReqId]);

  const selectedReq = requirements.find((r) => r._id === selectedReqId);
  const pendingCount = applications.filter(
    (a) => !a.screeningStatus || a.screeningStatus === 'pending' || a.screeningStatus === 'queued'
  ).length;

  const getApplyUrl = (req: RequirementRow) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    if (req.publicShareSlug) return `${origin}/apply/${req.publicShareSlug}`;
    return `${origin}/apply/${req._id}`;
  };

  const handleCopyLink = async (req: RequirementRow) => {
    const url = getApplyUrl(req);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(req._id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setMessage(`Shareable link: ${url}`);
    }
  };

  const handleScreenPending = async () => {
    if (!selectedReqId) return;
    setScreeningBusy(true);
    setError('');
    setMessage('');
    try {
      const res = await agencyApi.screenPendingApplications(selectedReqId);
      const payload = res?.data || res;
      setMessage(payload?.message || 'Pending applications queued/screened using Smart Screening credits.');
      await Promise.all([loadWorkspace(), loadApplications(selectedReqId)]);
    } catch (err: any) {
      setError(
        err?.message ||
          'Unable to screen pending applications. Ensure you have active Smart Screening credits.'
      );
    } finally {
      setScreeningBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <HireSmartSidebar />

        <main className="min-w-0 flex-1 space-y-6">
          {/* Header */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                  <Link2 className="h-3.5 w-3.5" /> Application Screening
                </div>
                <h1 className="mt-2 text-2xl font-bold text-slate-900">
                  External Application Screening
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Share job application links with external applicants, track pending responses, and run Smart RaaS Screening against your JD rules.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-right">
                  <div className="text-xs font-medium text-slate-500">Smart Screening Credits</div>
                  <div className="text-xl font-bold text-slate-900">{credits}</div>
                </div>
                <Link
                  to="/agency/services?focus=application_screening"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  <Sparkles className="h-4 w-4" /> Buy Screening Credits
                </Link>
              </div>
            </div>
          </div>

          {message && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              {message}
            </div>
          )}
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Loading requirements and application links...
            </div>
          ) : requirements.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <h2 className="text-base font-bold text-slate-900">No job requirements yet</h2>
              <p className="mt-1 text-sm text-slate-500">
                Create a requirement first to generate a shareable application link and screen incoming candidates.
              </p>
              <Link
                to="/agency/requirements/new"
                className="mt-4 inline-flex items-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Create Job Requirement
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
              {/* Requirements List */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-2 h-fit">
                <div className="flex items-center justify-between px-1 pb-2 border-b border-slate-100">
                  <h2 className="text-sm font-bold text-slate-900">
                    Requirements ({requirements.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => void loadWorkspace()}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                    title="Refresh requirements"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </button>
                </div>

                <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1">
                  {requirements.map((req) => {
                    const active = req._id === selectedReqId;
                    const clientLabel =
                      typeof req.clientId === 'object' && req.clientId?.name
                        ? req.clientId.name
                        : req.clientName || 'Internal Client';
                    return (
                      <button
                        key={req._id}
                        type="button"
                        onClick={() => setSelectedReqId(req._id)}
                        className={`w-full rounded-xl border p-3 text-left transition ${
                          active
                            ? 'border-indigo-500 bg-indigo-50/70'
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <div className="text-sm font-bold text-slate-900">
                          {req.title || req.roleTitle || 'Untitled Requirement'}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">{clientLabel}</div>
                        <div className="mt-2 flex items-center justify-between text-xs">
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium capitalize text-slate-700">
                            {req.status || 'draft'}
                          </span>
                          {typeof req.pendingScreeningCount === 'number' && req.pendingScreeningCount > 0 && (
                            <span className="rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
                              {req.pendingScreeningCount} pending
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Requirement Applications */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
                {selectedReq ? (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900">
                          {selectedReq.title || selectedReq.roleTitle || 'Requirement'}
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500 break-all">
                          Application Link: {getApplyUrl(selectedReq)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleCopyLink(selectedReq)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          {copiedId === selectedReq._id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" /> Copy Apply Link
                            </>
                          )}
                        </button>
                        <Link
                          to={`/agency/requirements/${selectedReq._id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Open Requirement
                        </Link>
                        <button
                          type="button"
                          onClick={() => void handleScreenPending()}
                          disabled={screeningBusy || pendingCount === 0}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          {screeningBusy
                            ? 'Screening...'
                            : `Screen Pending (${pendingCount})`}
                        </button>
                      </div>
                    </div>

                    {appsLoading ? (
                      <div className="py-8 text-center text-sm text-slate-500">
                        Loading candidate applications...
                      </div>
                    ) : applications.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">
                        <div className="text-sm font-semibold text-slate-800">
                          No candidate applications received yet
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          Copy and share the application link above on LinkedIn, WhatsApp, or email to collect and screen applicants here.
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200 text-sm">
                          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                            <tr>
                              <th className="px-4 py-2.5">Applicant</th>
                              <th className="px-4 py-2.5">Screening Status</th>
                              <th className="px-4 py-2.5">Match Score</th>
                              <th className="px-4 py-2.5">Mandatory</th>
                              <th className="px-4 py-2.5">Matched Skills</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {applications.map((app) => (
                              <tr key={app._id} className="hover:bg-slate-50/70">
                                <td className="px-4 py-3">
                                  <div className="font-semibold text-slate-900">
                                    {app.candidateName || 'Applicant'}
                                  </div>
                                  {app.email && (
                                    <div className="text-xs text-slate-500">{app.email}</div>
                                  )}
                                </td>
                                <td className="px-4 py-3">
                                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-700">
                                    {app.screeningStatus || 'pending'}
                                  </span>
                                </td>
                                <td className="px-4 py-3 font-semibold text-slate-900">
                                  {typeof app.matchPercentage === 'number'
                                    ? `${Math.round(app.matchPercentage)}%`
                                    : 'Not screened'}
                                </td>
                                <td className="px-4 py-3 text-xs">
                                  {app.mandatoryMet === true ? (
                                    <span className="text-emerald-700 font-semibold">Met</span>
                                  ) : app.mandatoryMet === false ? (
                                    <span className="text-rose-700 font-semibold">Missing</span>
                                  ) : (
                                    <span className="text-slate-400">—</span>
                                  )}
                                </td>
                                <td className="px-4 py-3 text-xs text-slate-600">
                                  {app.matchedSkills && app.matchedSkills.length > 0
                                    ? app.matchedSkills.slice(0, 5).join(', ')
                                    : '—'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </>
                ) : null}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
