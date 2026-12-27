import React, { useEffect, useState } from 'react';
import { HireSmartSidebar } from '../../components/HireSmartSidebar';
import { osApi } from '../../api/osApi';
import { Settings, Plus, CheckCircle2, AlertCircle } from 'lucide-react';

const SEMANTIC_CATEGORIES = [
  'new', 'screening', 'shortlisted', 'submitted', 'interview_pending',
  'interview_scheduled', 'interview_in_progress', 'interview_passed',
  'rejected', 'final_selected', 'offered', 'offer_accepted',
  'offer_declined', 'onboarding_pending', 'joined', 'withdrawn', 'on_hold',
];

export const PipelineSettingsPage: React.FC = () => {
  const [statuses, setStatuses] = useState<any[]>([]);
  const [code, setCode] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [semanticCategory, setSemanticCategory] = useState('interview_passed');
  const [color, setColor] = useState('#4F46E5');
  const [sortOrder, setSortOrder] = useState(15);
  const [requiresReason, setRequiresReason] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const load = async () => {
    try {
      const res = await osApi.getPipelineStatuses();
      setStatuses(res.data.statuses || []);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.response?.data?.message || 'Failed to load statuses.' });
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await osApi.createCustomStatus({
        code: code.trim().toLowerCase().replace(/\s+/g, '_'),
        displayName: displayName.trim(),
        semanticCategory,
        color,
        sortOrder: Number(sortOrder),
        requiresReason,
      });
      setCode('');
      setDisplayName('');
      setFeedback({ type: 'success', text: 'Custom organization status added.' });
      await load();
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.response?.data?.message || 'Unable to create custom status.' });
    }
  };

  const toggleActive = async (st: any) => {
    try {
      await osApi.updateCustomStatus(st.code, { isActive: !st.isActive });
      await load();
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.response?.data?.message || 'Update failed.' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 flex flex-col lg:flex-row gap-6">
        <HireSmartSidebar />
        <main className="flex-1 min-w-0 space-y-6">
          <div>
            <h1 className="text-xl font-bold text-[#0F172A] flex items-center gap-2">
              <Settings className="h-5 w-5 text-[#4F46E5]" /> Recruitment Pipeline Settings
            </h1>
            <p className="text-xs text-[#64748B] mt-0.5">
              Customize organization-specific stages mapped to stable semantic analytics categories.
            </p>
          </div>

          {feedback && (
            <div className={`rounded-xl border px-4 py-3 text-xs flex items-center gap-2 ${
              feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}>
              {feedback.type === 'success' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
              {feedback.text}
            </div>
          )}

          <form onSubmit={handleCreate} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-[#4F46E5]" /> Add Custom Organization Status
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Display Name (e.g. Coding Test Completed)"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <input
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Code (e.g. coding_test_completed)"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <select
                value={semanticCategory}
                onChange={(e) => setSemanticCategory(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              >
                {SEMANTIC_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value))}
                  className="w-20 rounded-xl border border-slate-200 px-2 py-2 text-xs"
                  title="Order"
                />
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="h-9 w-10 rounded-lg border border-slate-200"
                />
                <label className="flex items-center gap-1 text-[11px] text-slate-600">
                  <input type="checkbox" checked={requiresReason} onChange={(e) => setRequiresReason(e.target.checked)} />
                  Reason
                </label>
              </div>
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Add Status
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-x-auto" role="region" aria-label="Pipeline statuses" tabIndex={0}>
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Order</th>
                  <th className="px-4 py-2.5">Display Name</th>
                  <th className="px-4 py-2.5">Semantic Category</th>
                  <th className="px-4 py-2.5">Scope</th>
                  <th className="px-4 py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {statuses.map((st) => (
                  <tr key={st.code}>
                    <td className="px-4 py-2.5 text-slate-500">{st.sortOrder}</td>
                    <td className="px-4 py-2.5 font-semibold text-slate-900 flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: st.color }} />
                      {st.displayName}
                    </td>
                    <td className="px-4 py-2.5 text-slate-600">{st.semanticCategory}</td>
                    <td className="px-4 py-2.5 capitalize text-slate-500">{st.scope}</td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => toggleActive(st)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                          st.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {st.isActive ? 'Active' : 'Archived'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
};
