import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { Trophy, Timer, ShieldCheck, CheckCircle2, Share2, ArrowRight, Sparkles } from 'lucide-react';

export const BeatWorkezzyPage: React.FC = () => {
  const signedIn = useAuthStore(s => s.isAuthenticated);
  const [stats, setStats] = useState<any>(null);
  const [category, setCategory] = useState<'it' | 'non_it'>('it');
  const [packages, setPackages] = useState<any[]>([]);
  const [activeSession, setActiveSession] = useState<any>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/growth/challenge/stats').then((r) => setStats(r.data)).catch(() => undefined);
    if (!signedIn) { setPackages([]); return; }
    api
      .get(`/growth/challenge/packages?category=${category}`)
      .then((r) => setPackages(r.data?.packages || []))
      .catch(() => setPackages([]));
  }, [category, signedIn]);

  useEffect(() => {
    if (!activeSession || result) return;
    const t = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [activeSession, result]);

  const startChallenge = async (packageCode: string) => {
    setError(null);
    setLoading(true);
    try {
      const res = await api.post('/growth/challenge/start', { packageCode });
      setActiveSession(res.data);
      setSelected([]);
      setElapsedSec(0);
      setResult(null);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Please sign in with a verified recruiter account to start the challenge.');
    } finally {
      setLoading(false);
    }
  };

  const toggleCandidate = (code: string) => {
    if (!activeSession) return;
    setSelected((prev) =>
      prev.includes(code)
        ? prev.filter((c) => c !== code)
        : prev.length < activeSession.shortlistSize
        ? [...prev, code]
        : prev
    );
  };

  const submitShortlist = async () => {
    if (!activeSession) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/growth/challenge/submit', {
        sessionId: activeSession.sessionId,
        selectedCandidateCodes: selected,
      });
      setResult(res.data.result);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to submit shortlist.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-10 px-4">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/30 p-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-400/30 text-teal-300 text-xs font-semibold mb-4">
            <Trophy className="w-4 h-4" /> Recruitment Intelligence Challenge
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Can You Beat Workezzy?</h1>
          <p className="mt-2 text-slate-300 text-lg">
            Your recruitment expertise versus Workezzy Hiring Intelligence.
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Accuracy and speed are reported separately against pre-approved reference answer keys. Document extraction is preprocessed; Workezzy timing measures matching only.
          </p>

          {stats?.stats && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-4">
                <div className="text-xs text-slate-400">Completed Valid Challenges</div>
                <div className="text-2xl font-bold text-white mt-1">{stats.stats.completedValidChallenges}</div>
              </div>
              <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-4">
                <div className="text-xs text-slate-400">Workezzy Wins / Recruiter Wins</div>
                <div className="text-2xl font-bold text-teal-300 mt-1">
                  {stats.stats.workezzyWins} / {stats.stats.recruiterWins}
                </div>
              </div>
              <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-4">
                <div className="text-xs text-slate-400">Workezzy Benchmark Accuracy</div>
                <div className="text-2xl font-bold text-indigo-300 mt-1">{stats.stats.workezzyBenchmarkAccuracyPercent}%</div>
              </div>
              <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-4">
                <div className="text-xs text-slate-400">Recruiter Benchmark Accuracy</div>
                <div className="text-2xl font-bold text-purple-300 mt-1">{stats.stats.recruiterBenchmarkAccuracyPercent}%</div>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="rounded-xl bg-rose-950/60 border border-rose-500/40 p-4 text-sm text-rose-200">
            {error}
          </div>
        )}

        {!activeSession && (
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">Select Your Challenge Track</h2>
                <p className="text-sm text-slate-400">JDs, skills, and reference shortlists remain hidden until you start.</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setCategory('it')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    category === 'it' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  IT Challenges
                </button>
                <button
                  onClick={() => setCategory('non_it')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    category === 'non_it' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  Non-IT Challenges
                </button>
              </div>
            </div>

            {packages.length === 0 ? (
              <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-6 text-center text-sm text-slate-400">
                {signedIn ? 'No challenges available in this category.' : <Link className="text-indigo-300 underline" to="/agency/login">Sign in to view available challenges</Link>}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {packages.map((pkg) => (
                  <div key={pkg.packageCode} className="rounded-xl bg-slate-950 border border-slate-800 p-5 flex flex-col justify-between gap-4">
                    <div>
                      <span className="text-xs font-mono text-teal-300">{pkg.packageCode}</span>
                      <h3 className="text-lg font-semibold mt-1">{pkg.displayTitle}</h3>
                      <p className="text-xs text-slate-400 mt-1">Select top {pkg.shortlistSize} candidates</p>
                    </div>
                    <button
                      disabled={loading}
                      onClick={() => startChallenge(pkg.packageCode)}
                      className="w-full py-2.5 rounded-lg bg-gradient-to-r from-indigo-600 to-teal-600 text-sm font-semibold hover:opacity-95"
                    >
                      Start Challenge
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeSession && !result && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-slate-900 border border-indigo-500/40 p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-indigo-300">Recruiter</span>
                  <span className="inline-flex items-center gap-1 text-sm font-mono text-white">
                    <Timer className="w-4 h-4" /> {elapsedSec}s
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-2">
                  Selected: {selected.length} / {activeSession.shortlistSize}
                </p>
              </div>
              <div className="rounded-xl bg-slate-900 border border-teal-500/40 p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-teal-300">Workezzy</span>
                  <span className="inline-flex items-center gap-1 text-xs text-teal-200">
                    <CheckCircle2 className="w-4 h-4" /> {activeSession.workezzyStatus?.completionTimeMs} ms
                  </span>
                </div>
                <p className="text-sm text-white mt-2">{activeSession.workezzyStatus?.message}</p>
                <p className="text-xs text-slate-400 mt-1">Shortlist locked until you submit.</p>
              </div>
            </div>

            <div className="rounded-xl bg-slate-900 border border-slate-800 p-6">
              <h2 className="text-lg font-semibold">{activeSession.jdTitle}</h2>
              <p className="text-sm text-slate-300 mt-2 whitespace-pre-line">{activeSession.jdText}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeSession.resumes?.map((r: any) => {
                const isSelected = selected.includes(r.candidateCode);
                return (
                  <button
                    key={r.candidateCode}
                    type="button"
                    onClick={() => toggleCandidate(r.candidateCode)}
                    className={`text-left rounded-xl p-5 border transition ${
                      isSelected
                        ? 'bg-indigo-950/60 border-indigo-400'
                        : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{r.displayLabel}</span>
                      <span className="text-xs text-slate-400">{r.yearsExperience} yrs</span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1">{r.summary}</p>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {r.skills?.map((s: string) => (
                        <span key={s} className="px-2 py-0.5 rounded bg-slate-800 text-xs text-slate-200">
                          {s}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              disabled={loading || selected.length === 0}
              onClick={submitShortlist}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-indigo-600 font-semibold text-white disabled:opacity-50"
            >
              Submit Shortlist ({selected.length}/{activeSession.shortlistSize})
            </button>
          </div>
        )}

        {result && (
          <div className="rounded-2xl bg-slate-900 border border-teal-500/40 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs uppercase tracking-wider text-teal-300 font-semibold">Challenge Outcome</div>
                <h2 className="text-2xl font-bold mt-1">{result.outcome.replace('_', ' ').toUpperCase()}</h2>
              </div>
              {result.certificateId && (
                <div className="rounded-lg bg-slate-950 border border-slate-800 px-4 py-2 text-xs">
                  <ShieldCheck className="w-4 h-4 inline mr-1 text-teal-400" />
                  Certificate: <span className="font-mono">{result.certificateId}</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="rounded-lg bg-slate-950 p-3">
                <div className="text-xs text-slate-400">Your Accuracy</div>
                <div className="text-xl font-bold">{result.recruiterAccuracyPercent}%</div>
              </div>
              <div className="rounded-lg bg-slate-950 p-3">
                <div className="text-xs text-slate-400">Workezzy Accuracy</div>
                <div className="text-xl font-bold text-teal-300">{result.workezzyAccuracyPercent}%</div>
              </div>
              <div className="rounded-lg bg-slate-950 p-3">
                <div className="text-xs text-slate-400">Your Time</div>
                <div className="text-xl font-bold">{Math.round(result.recruiterCompletionMs / 1000)}s</div>
              </div>
              <div className="rounded-lg bg-slate-950 p-3">
                <div className="text-xs text-slate-400">Workezzy Match Time</div>
                <div className="text-xl font-bold">{result.workezzyCompletionMs}ms</div>
              </div>
            </div>

            <div className="rounded-xl bg-gradient-to-r from-indigo-950 to-slate-950 border border-indigo-500/30 p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-teal-300" /> {result.conversionCta}
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Start with HireSmart Services or test 5 real resumes on your own JD.
                </p>
              </div>
              <div className="flex gap-3">
                <Link
                  to="/hiresmart"
                  className="px-4 py-2 rounded-lg bg-indigo-600 text-sm font-semibold inline-flex items-center gap-1"
                >
                  Explore HireSmart <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => navigator.clipboard?.writeText(window.location.href)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-sm inline-flex items-center gap-1"
                >
                  <Share2 className="w-4 h-4" /> Share Link
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
