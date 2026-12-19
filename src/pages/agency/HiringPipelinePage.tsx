import React, { useEffect, useState } from 'react';
import { HireSmartSidebar } from '../../components/HireSmartSidebar';
import { osApi } from '../../api/osApi';
import { GitBranch, Filter, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

export const HiringPipelinePage: React.FC = () => {
  const [statuses, setStatuses] = useState<any[]>([]);
  const [countsByCode, setCountsByCode] = useState<Record<string, number>>({});
  const [records, setRecords] = useState<any[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [sourceFilter, setSourceFilter] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [transitionTarget, setTransitionTarget] = useState<any>(null);
  const [nextStatusCode, setNextStatusCode] = useState('');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const loadDashboard = async (statusFilter = selectedStatus, src = sourceFilter) => {
    setLoading(true);
    setError(null);
    try {
      const res = await osApi.getPipelineDashboard({
        ...(statusFilter ? { statusCode: statusFilter } : {}),
        ...(src ? { sourceType: src } : {}),
      });
      setStatuses(res.data.statuses || []);
      setCountsByCode(res.data.countsByCode || {});
      setRecords(res.data.records || []);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to load hiring pipeline.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleTransition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transitionTarget || !nextStatusCode) return;
    setSaving(true);
    setError(null);
    try {
      await osApi.transitionStatus({
        requirementId: transitionTarget.requirementId,
        candidateAssociationId: transitionTarget.candidateAssociationId,
        sourceType: transitionTarget.sourceType,
        newStatusCode: nextStatusCode,
        reason: reason || undefined,
        notes: notes || undefined,
      });
      setTransitionTarget(null);
      setReason('');
      setNotes('');
      await loadDashboard();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Status transition failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 flex flex-col lg:flex-row gap-6">
        <HireSmartSidebar />
        <main className="flex-1 min-w-0 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-[#0F172A] flex items-center gap-2">
                <GitBranch className="h-5 w-5 text-[#4F46E5]" />
                Hiring Pipeline
              </h1>
              <p className="text-xs text-[#64748B] mt-0.5">
                Requirement-scoped candidate stages across Talent Search, Applications, Private CVs &amp; Mailer.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={sourceFilter}
                onChange={(e) => {
                  setSourceFilter(e.target.value);
                  loadDashboard(selectedStatus, e.target.value);
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
              >
                <option value="">All Sources</option>
                <option value="talent_search">Talent Search</option>
                <option value="job_application">Job Applications</option>
                <option value="private_cv">Private CVs</option>
                <option value="mailer_attachment">Mailer</option>
              </select>
              <button
                type="button"
                onClick={() => loadDashboard()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Refresh
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" /> {error}
            </div>
          )}

          {/* Clickable Status Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedStatus('');
                loadDashboard('', sourceFilter);
              }}
              className={`rounded-2xl border p-3 text-left transition ${
                selectedStatus === ''
                  ? 'border-[#4F46E5] bg-indigo-50/60 shadow-sm'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <p className="text-[11px] font-semibold text-[#64748B]">All Active Stages</p>
              <p className="mt-1 text-lg font-bold text-[#0F172A]">
                {Object.values(countsByCode).reduce((a, b) => a + b, 0)}
              </p>
            </button>
            {statuses.map((s) => (
              <button
                key={s.code}
                type="button"
                onClick={() => {
                  setSelectedStatus(s.code);
                  loadDashboard(s.code, sourceFilter);
                }}
                className={`rounded-2xl border p-3 text-left transition ${
                  selectedStatus === s.code
                    ? 'border-[#4F46E5] bg-indigo-50/60 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: s.color || '#4F46E5' }} />
                  <p className="text-[11px] font-semibold text-[#64748B] truncate">{s.displayName}</p>
                </div>
                <p className="mt-1 text-lg font-bold text-[#0F172A]">{countsByCode[s.code] || 0}</p>
              </button>
            ))}
          </div>

          {/* Pipeline Table */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <span className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                <Filter className="h-3.5 w-3.5 text-[#4F46E5]" />
                {selectedStatus ? `Filtered Stage: ${selectedStatus}` : 'All Authorized Pipeline Records'} ({records.length})
              </span>
            </div>
            {loading ? (
              <div className="p-8 text-center text-xs text-slate-500">Loading pipeline records...</div>
            ) : records.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No candidate pipeline transitions recorded for the selected filters yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5">Association ID</th>
                      <th className="px-4 py-2.5">Source</th>
                      <th className="px-4 py-2.5">Current Stage</th>
                      <th className="px-4 py-2.5">Semantic Category</th>
                      <th className="px-4 py-2.5">Updated</th>
                      <th className="px-4 py-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {records.map((rec) => (
                      <tr key={`${rec.requirementId}-${rec.candidateAssociationId}`} className="hover:bg-slate-50/70">
                        <td className="px-4 py-2.5 font-mono text-[11px] text-slate-700">
                          {String(rec.candidateAssociationId).slice(-8)}
                        </td>
                        <td className="px-4 py-2.5 capitalize text-slate-600">
                          {String(rec.sourceType).replace('_', ' ')}
                        </td>
                        <td className="px-4 py-2.5 font-semibold text-slate-900">{rec.currentStatusCode}</td>
                        <td className="px-4 py-2.5 text-slate-600">{rec.semanticCategory}</td>
                        <td className="px-4 py-2.5 text-slate-500">
                          {rec.updatedAt ? new Date(rec.updatedAt).toLocaleDateString() : '—'}
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setTransitionTarget(rec);
                              setNextStatusCode(rec.currentStatusCode);
                            }}
                            className="rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-[#4F46E5] hover:bg-indigo-100"
                          >
                            Update Stage
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {transitionTarget && (
            <form onSubmit={handleTransition} className="rounded-2xl border border-indigo-200 bg-white p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#4F46E5]" /> Update Candidate Stage
                </h2>
                <button type="button" onClick={() => setTransitionTarget(null)} className="text-xs text-slate-500 hover:text-slate-700">
                  Cancel
                </button>
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Next Status</label>
                  <select
                    value={nextStatusCode}
                    onChange={(e) => setNextStatusCode(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  >
                    {statuses.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.displayName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Reason (if rejecting / holding)</label>
                  <input
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Optional or required by stage"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Internal Notes</label>
                  <input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Private recruiter note"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Transition'}
                </button>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
};
