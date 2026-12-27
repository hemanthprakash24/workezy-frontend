import {Mentor,Practice} from '../../components/Mentor';
import React, { useEffect, useState } from 'react';
import { workezzy3Api } from '../../api/workezzy3Api';
import { Sparkles, ShieldCheck, CheckCircle2, Clock, AlertTriangle, Lock } from 'lucide-react';

export const CareerAgentPage: React.FC = () => {
  const [dashboard, setDashboard] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [locations,setLocations]=useState('');
  const [targetRole, setTargetRole] = useState('');
  const [targetSalary, setTargetSalary] = useState(0);
  const [prep,setPrep]=useState(true);
  const [autoApply, setAutoApply] = useState(false);
  const [reverseOptIn, setReverseOptIn] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const load = async () => {
    setError(null);
    try {
      const data = await workezzy3Api.getCareerAgentDashboard();
      setDashboard(data);
      if (data.profile) {
        setLocations((data.profile.targetLocations||[]).join(', '));
        setTargetRole(data.profile.targetRole || '');
        setTargetSalary(data.profile.targetSalaryMinLakhs || 0);
        setPrep(data.profile.consents?.allowInterviewPrep!==false);setAutoApply(Boolean(data.profile.consents?.autoApplyEnabled));
        setReverseOptIn(Boolean(data.profile.consents?.reverseRecruitmentOptIn));
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'AI Career Agent is currently disabled or unavailable.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      await workezzy3Api.updateCareerAgentProfile({
        targetRole,targetLocations:locations.split(',').map(s=>s.trim()).filter(Boolean),
        targetSalaryMinLakhs: targetSalary,
        consents: {
          autoApplyEnabled: autoApply, allowInterviewPrep:prep,
          reverseRecruitmentOptIn: reverseOptIn,
        },
      });
      await load();
      setSaved(true);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not save Career Agent preferences.');
    } finally {
      setSaving(false);
    }
  };

  const handleApproveApp = async (appId: string) => {
    try {
      await workezzy3Api.approveCareerAgentApplication(appId);
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not approve application.');
    }
  };

  const handleRespondInvite = async (inviteId: string, decision: 'accepted' | 'declined') => {
    try {
      await workezzy3Api.respondCareerAgentInvite(inviteId, decision);
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not respond to invite.');
    }
  };

  const handleQueueRecommendation = async (requirementId: string) => {
    try {
      await workezzy3Api.queueCareerAgentApplication({ requirementId, mode: autoApply ? 'auto_apply' : 'review_first' });
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not queue recommended job.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 sm:p-6 lg:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-indigo-600" />
            AI Career Agent — Candidate Copilot
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            Review-first applications, truthful resume tailoring, opt-in reverse recruitment, and strict privacy isolation.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-800 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSave} onChange={() => setSaved(false)} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Career Goals &amp; Granular Consents</h2>
            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-semibold">
              <Lock className="h-3.5 w-3.5" /> Hidden from agency reports
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">Target Role</span>
              <input value={targetRole} onChange={(e) => setTargetRole(e.target.value)} placeholder="e.g. Senior Backend Engineer" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
            </label>
            <label className="block text-sm">Preferred locations (comma separated)<input className="w-full rounded-xl border px-3 py-2" value={locations} onChange={e=>setLocations(e.target.value)}/></label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">Minimum Target CTC (Lakhs)</span>
              <input type="number" value={targetSalary} onChange={(e) => setTargetSalary(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
            </label>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 text-xs">
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={autoApply} onChange={(e) => setAutoApply(e.target.checked)} />
              <span>Allow automatic applications to eligible Workezzy jobs with active Job Assist</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={reverseOptIn} onChange={(e) => setReverseOptIn(e.target.checked)} />
              <span>Opt-in to Reverse Recruitment Invites</span>
            </label>
            <label className="inline-flex items-center gap-2"><input type="checkbox" checked={prep} onChange={e=>setPrep(e.target.checked)}/>Interview practice
            </label>
          </div>
          <button type="submit" disabled={saving} className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">
            {saving ? 'Saving...' : 'Save Career Preferences'}
          </button>
          {saved && !error && <p role="status" className="text-sm font-medium text-emerald-700">Career preferences saved.</p>}
        </form>

        {dashboard&&<Mentor data={dashboard}/>}
        {dashboard && <section className="rounded-2xl bg-white p-5 border space-y-3">
          <h2 className="font-bold">Open roles matching your saved preferences</h2>
          {!dashboard.recommendations?.length&&<p>Save a target role to see available jobs. No new matches yet.</p>}
          {dashboard.recommendations?.map((job:any)=><article key={job.id} className="border-t py-3 text-sm space-y-2">
            <strong>{job.title} · {job.location}</strong>
            <p>Skills on your profile · {job.matched.join(', ')||'No exact matches'}</p>
            {!!job.gaps.length&&<p>Check against your experience · {job.gaps.join(', ')}</p>}
            {job.practice&&<p>Interview practice · {job.practice}</p>}
            {!!job.missing?.length&&<p>Mandatory skills without an exact profile match · {job.missing.join(', ')}</p>}
            <Practice job={job}/>
            {job.link?<a href={job.link} target="_blank" rel="noopener noreferrer" className="text-indigo-700 underline">Continue on {new URL(job.link).hostname} · submit there yourself</a>:<button className="text-indigo-700 font-semibold" onClick={async()=>{try{await workezzy3Api.queueCareerAgentApplication({requirementId:job.id,mode:'review_first'});await load()}catch{setError('Unable to queue this job. Refresh to check availability.')}}}>Queue for review</button>}
          </article>)}
        </section>}
        {dashboard && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-indigo-600" />
                While You Were Away
              </h2>
              {(dashboard.whileYouWereAway || []).length === 0 && <p className="text-xs text-slate-400">No recent agent activity.</p>}
              {(dashboard.whileYouWereAway || []).map((act: any) => (
                <div key={act._id} className="rounded-xl border border-slate-200 p-3 text-xs">
                  <div className="font-semibold text-slate-800">{act.actionType}</div>
                  <div className="text-slate-600 mt-0.5">{act.summary}</div>
                </div>
              ))}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Applications Queue
              </h2>
              {(dashboard.applications || []).length === 0 && <p className="text-xs text-slate-400">No queued applications.</p>}
              {(dashboard.applications || []).map((app: any) => (
                <div key={app._id} className="rounded-xl border border-slate-200 p-3 text-xs space-y-2">
                  <div className="font-semibold text-slate-800">Mode: {app.mode} · {app.recruiterStatus || (app.status==='submitted'?'Delivery unconfirmed':app.status)}</div>
                  <div className="text-slate-600">{app.tailoredSummary}</div>
                  {(app.interviewQuestions || []).length > 0 && (
                    <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-700">
                      {app.interviewQuestions.map((q: string) => (
                        <li key={q}>{q}</li>
                      ))}
                    </ul>
                  )}
                  {app.status === 'pending_review' && (
                    <button type="button" onClick={() => handleApproveApp(app._id)} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-white font-semibold">
                      <CheckCircle2 className="h-3 w-3" /> Approve &amp; Submit
                    </button>
                  )}
                </div>
              ))}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-slate-900">Reverse Recruitment Invites</h2>
              {(dashboard.reverseInvites || []).length === 0 && <p className="text-xs text-slate-400">No invites received.</p>}
              {(dashboard.reverseInvites || []).map((inv: any) => (
                <div key={inv._id} className="rounded-xl border border-slate-200 p-3 text-xs space-y-2">
                  <div className="text-slate-700">{inv.sanitizedPitch}</div>
                  {inv.status === 'pending' && (
                    <div className="flex gap-2">
                      <button type="button" onClick={() => handleRespondInvite(inv._id, 'accepted')} className="rounded-lg bg-indigo-600 px-2.5 py-1 text-white font-semibold">
                        Accept
                      </button>
                      <button type="button" onClick={() => handleRespondInvite(inv._id, 'declined')} className="rounded-lg bg-slate-200 px-2.5 py-1 text-slate-700 font-semibold">
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
