import React, { useEffect, useState } from 'react';
import { osApi } from '../api/osApi';
import { ShieldCheck, Sparkles, AlertTriangle, CheckCircle2 } from 'lucide-react';

export const CandidateOsPanel: React.FC = () => {
  const [passport, setPassport] = useState<any>(null);
  const [confirmation, setConfirmation] = useState<any>(null);
  const [consistency, setConsistency] = useState<any>(null);
  const [pipelineStatuses, setPipelineStatuses] = useState<any[]>([]);
  const [availabilityStatus, setAvailabilityStatus] = useState('unknown');
  const [workModePreference, setWorkModePreference] = useState('unknown');
  const [noticePeriodDays, setNoticePeriodDays] = useState<string>('');
  const [expectedSalaryLPA, setExpectedSalaryLPA] = useState<string>('');
  const [clarifyCode, setClarifyCode] = useState('');
  const [clarifyText, setClarifyText] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadAll = async () => {
    try {
      const [pRes, cRes, sRes] = await Promise.all([
        osApi.getCandidatePassport(),
        osApi.getCandidateConsistency(),
        osApi.getCandidatePipelineStatus(),
      ]);
      const p = pRes.data.passport;
      setPassport(p);
      setConfirmation(pRes.data.availabilityConfirmation);
      setConsistency(cRes.data.report);
      setPipelineStatuses(sRes.data.statuses || []);
      if (p?.intent) {
        setAvailabilityStatus(p.intent.availabilityStatus || 'unknown');
        setWorkModePreference(p.intent.workModePreference || 'unknown');
        if (p.intent.noticePeriodDays !== null && p.intent.noticePeriodDays !== undefined) {
          setNoticePeriodDays(String(p.intent.noticePeriodDays));
        }
        if (p.intent.expectedSalaryLPA !== null && p.intent.expectedSalaryLPA !== undefined) {
          setExpectedSalaryLPA(String(p.intent.expectedSalaryLPA));
        }
      }
    } catch {
      // Optional panel when candidate profile is not yet created
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleRespondConfirmation = async (response: 'active_looking' | 'not_looking') => {
    await osApi.respondAvailabilityConfirmation(response);
    setFeedback('Availability confirmation updated for 7 days.');
    await loadAll();
  };

  const handleSaveIntent = async (e: React.FormEvent) => {
    e.preventDefault();
    await osApi.updateCandidateIntent({
      availabilityStatus,
      workModePreference,
      ...(noticePeriodDays !== '' ? { noticePeriodDays: Number(noticePeriodDays) } : {}),
      ...(expectedSalaryLPA !== '' ? { expectedSalaryLPA: Number(expectedSalaryLPA) } : {}),
    });
    setFeedback('Live intent preferences saved.');
    await loadAll();
  };

  const handleClarify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clarifyCode || !clarifyText.trim()) return;
    await osApi.submitConsistencyClarification(clarifyCode, clarifyText.trim());
    setClarifyCode('');
    setClarifyText('');
    setFeedback('Clarification recorded.');
    await loadAll();
  };

  return (
    <div className="space-y-4">
      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> {feedback}
        </div>
      )}

      {confirmation?.status === 'pending' && (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-4 space-y-3">
          <p className="text-xs font-bold text-indigo-950">
            Your profile has been shortlisted for a relevant job opportunity. Are you actively looking for a job?
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleRespondConfirmation('active_looking')}
              className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              Yes, actively looking
            </button>
            <button
              type="button"
              onClick={() => handleRespondConfirmation('not_looking')}
              className="rounded-xl bg-white border border-slate-300 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              No, not right now
            </button>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {/* Live Intent Form */}
        <form onSubmit={handleSaveIntent} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
          <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-[#4F46E5]" /> Live Intent &amp; Availability
          </h3>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <select value={availabilityStatus} onChange={(e) => setAvailabilityStatus(e.target.value)} className="rounded-xl border border-slate-200 px-2.5 py-2">
              <option value="unknown">Availability: Unknown</option>
              <option value="active">Actively Looking</option>
              <option value="passive">Passive / Open</option>
              <option value="unavailable">Not Looking</option>
            </select>
            <select value={workModePreference} onChange={(e) => setWorkModePreference(e.target.value)} className="rounded-xl border border-slate-200 px-2.5 py-2">
              <option value="unknown">Work Mode: Unknown</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="office">Office</option>
              <option value="any">Any</option>
            </select>
            <input
              type="number"
              value={noticePeriodDays}
              onChange={(e) => setNoticePeriodDays(e.target.value)}
              placeholder="Notice period (days)"
              className="rounded-xl border border-slate-200 px-2.5 py-2"
            />
            <input
              type="number"
              value={expectedSalaryLPA}
              onChange={(e) => setExpectedSalaryLPA(e.target.value)}
              placeholder="Expected CTC (LPA)"
              className="rounded-xl border border-slate-200 px-2.5 py-2"
            />
          </div>
          <button type="submit" className="rounded-xl bg-[#4F46E5] px-3.5 py-1.5 text-xs font-semibold text-white">
            Save Intent
          </button>
        </form>

        {/* Skill Passport & Consistency */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-2.5">
          <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-600" /> Skill Passport &amp; Consistency
          </h3>
          <p className="text-[11px] text-slate-600">
            Passport Skills: <strong>{passport?.skills?.length ?? 0}</strong> · Corrections: <strong>{passport?.correctionCount ?? 0}</strong>
          </p>
          {passport?.skills?.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {passport.skills.slice(0, 8).map((sk: any) => (
                <span key={sk.skillName} className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] text-slate-700">
                  {sk.skillName} · {sk.totalMonths > 0 ? `${sk.years}y ${sk.months}m` : 'Unknown duration'}
                </span>
              ))}
            </div>
          )}
          {consistency?.issues?.length > 0 ? (
            <div className="space-y-2">
              {consistency.issues.slice(0, 3).map((iss: any) => (
                <div key={iss.code} className="rounded-xl bg-amber-50 border border-amber-200 p-2 text-[11px] text-amber-900 flex items-start justify-between gap-2">
                  <span className="flex items-start gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" /> {iss.message}
                  </span>
                  {iss.clarifiable && (
                    <button
                      type="button"
                      onClick={() => setClarifyCode(iss.code)}
                      className="shrink-0 font-semibold text-[#4F46E5] hover:underline"
                    >
                      Clarify
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[11px] text-emerald-700">No consistency issues detected.</p>
          )}
          {clarifyCode && (
            <form onSubmit={handleClarify} className="flex gap-2 pt-1">
              <input
                value={clarifyText}
                onChange={(e) => setClarifyText(e.target.value)}
                placeholder={`Clarify ${clarifyCode}...`}
                className="flex-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs"
              />
              <button type="submit" className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white">
                Submit
              </button>
            </form>
          )}
        </div>
      </div>

      {pipelineStatuses.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-2">
          <h3 className="text-xs font-bold text-slate-900">Your Application Stage Updates</h3>
          <div className="space-y-1.5">
            {pipelineStatuses.map((st) => (
              <div key={st.requirementId} className="flex items-center justify-between text-xs border-b border-slate-100 pb-1.5">
                <span className="font-medium text-slate-800">{st.requirementTitle}</span>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#4F46E5]">
                  {st.currentStatusCode}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
