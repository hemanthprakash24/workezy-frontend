import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { agencyApi } from '../../api/agencyApi';
import { Badge } from '../../components/Badge';
import { Modal } from '../../components/Modal';
import {
  ArrowLeft,
  Sparkles,
  CheckCircle,
  Eye,
  Lock,
  Layers,
  FileText,
  AlertTriangle,
  RefreshCw,
  Coins
} from 'lucide-react';

export const RequirementDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [detail, setDetail] = useState<any>(null);
  const [matches, setMatches] = useState<any[]>([]);
  const [selectedTier, setSelectedTier] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [matchingRunning, setMatchingRunning] = useState(false);
  const [isPackageModalOpen, setIsPackageModalOpen] = useState(false);
  const [isRevealModalOpen, setIsRevealModalOpen] = useState(false);
  const [selectedCandidates, setSelectedCandidates] = useState<string[]>([]);
  const [revealing, setRevealing] = useState(false);
  const [closing, setClosing] = useState(false);

  const loadData = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const [detRes, matRes] = await Promise.all([
        agencyApi.getRequirementDetail(id),
        agencyApi.getMatches(id, selectedTier || undefined),
      ]);

      if (detRes.data.success) setDetail(detRes.data);
      if (matRes.data.success) setMatches(matRes.data.matches);
    } catch (err) {
      console.error('Failed to load requirement details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id, selectedTier]);

  const handleRunMatching = async () => {
    if (!id) return;
    try {
      setMatchingRunning(true);
      const res = await agencyApi.runMatch(id);
      if (res.data.success) {
        alert('Project-to-Requirement Intelligence pass completed!');
        loadData();
      }
    } catch (err: any) {
      alert(`Matching error: ${err.message}`);
    } finally {
      setMatchingRunning(false);
    }
  };

  const handlePurchasePackage = async (type: 'pkg_30' | 'pkg_50') => {
    if (!id) return;
    try {
      const res = await agencyApi.purchasePackage(id, type);
      if (res.data.success) {
        alert(res.data.message);
        setIsPackageModalOpen(false);
        loadData();
      }
    } catch (err: any) {
      alert(`Package purchase error: ${err.message}`);
    }
  };

  const handleRevealSelected = async () => {
    if (!id || selectedCandidates.length === 0) return;
    try {
      setRevealing(true);
      const res = await agencyApi.revealProfiles(id, selectedCandidates);
      if (res.data.success) {
        alert(res.data.message);
        setIsRevealModalOpen(false);
        setSelectedCandidates([]);
        loadData();
      }
    } catch (err: any) {
      alert(`Reveal error: ${err.response?.data?.message || err.message}`);
    } finally {
      setRevealing(false);
    }
  };

  const toggleSelectCandidate = (cid: string) => {
    if (selectedCandidates.includes(cid)) {
      setSelectedCandidates(selectedCandidates.filter((c) => c !== cid));
    } else {
      setSelectedCandidates([...selectedCandidates, cid]);
    }
  };

  const handleCloseRequirement = async () => {
    if (!id) return;
    const confirmed = window.confirm(
      'Are you sure you want to close this requirement? Once closed, your requirement slot will be freed and made available for genuine reuse.'
    );
    if (!confirmed) return;

    try {
      setClosing(true);
      const res = await agencyApi.closeRequirement(id, 'Hiring completed / requirement closed by agency recruiter');
      if (res.data.success) {
        alert(res.data.message);
        loadData();
      }
    } catch (err: any) {
      alert(`Error closing requirement: ${err.message}`);
    } finally {
      setClosing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-r-transparent"></div>
          <p className="mt-3 text-sm font-medium text-slate-600">Loading Requirement Intelligence...</p>
        </div>
      </div>
    );
  }

  const { requirement, skills, activePackage, distribution } = detail || {};
  const remainingAllowance = activePackage
    ? activePackage.profileAllowance - activePackage.profilesRevealedCount
    : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <button
        onClick={() => navigate('/agency')}
        className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Requirements
      </button>

      {/* Header Info */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-extrabold text-slate-900">{requirement?.title}</h1>
              <Badge variant="success">{requirement?.status?.toUpperCase()}</Badge>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Client: <span className="font-semibold text-slate-700">{requirement?.clientId?.clientName}</span> • Exp: {requirement?.minExperienceYears}-{requirement?.maxExperienceYears} yrs • Location: {requirement?.location}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleRunMatching}
              disabled={matchingRunning}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 shadow-sm"
            >
              <RefreshCw className={`h-4 w-4 ${matchingRunning ? 'animate-spin' : ''}`} />
              Re-run Intelligence Match
            </button>

            {activePackage ? (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs">
                <span className="font-bold text-indigo-900">Package Active: </span>
                <span className="text-indigo-700 font-semibold">{remainingAllowance} reveals remaining</span>
              </div>
            ) : (
              <button
                onClick={() => setIsPackageModalOpen(true)}
                className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 shadow-sm"
              >
                <Layers className="h-4 w-4" /> Purchase Profile Package (₹999)
              </button>
            )}

            {requirement?.status === 'active' && (
              <button
                onClick={handleCloseRequirement}
                disabled={closing}
                className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 shadow-sm transition"
              >
                {closing ? 'Closing...' : 'Close Requirement (Free Slot)'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live Match-Quality Distribution */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <button
          onClick={() => setSelectedTier(selectedTier === '80_plus' ? '' : '80_plus')}
          className={`rounded-2xl p-5 border text-left transition ${
            selectedTier === '80_plus' ? 'border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-500' : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Tier 1: 80% and Above</span>
          <p className="text-2xl font-black text-slate-900 mt-2">{distribution?.tier80Plus || 0}</p>
          <p className="text-xs text-slate-500 mt-1">High fit + mandatory passed</p>
        </button>

        <button
          onClick={() => setSelectedTier(selectedTier === '70_to_79' ? '' : '70_to_79')}
          className={`rounded-2xl p-5 border text-left transition ${
            selectedTier === '70_to_79' ? 'border-indigo-500 bg-indigo-50/60 ring-2 ring-indigo-500' : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">Tier 2: 70–79%</span>
          <p className="text-2xl font-black text-slate-900 mt-2">{distribution?.tier70To79 || 0}</p>
          <p className="text-xs text-slate-500 mt-1">Strong fit candidates</p>
        </button>

        <button
          onClick={() => setSelectedTier(selectedTier === '50_to_69' ? '' : '50_to_69')}
          className={`rounded-2xl p-5 border text-left transition ${
            selectedTier === '50_to_69' ? 'border-amber-500 bg-amber-50/60 ring-2 ring-amber-500' : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <span className="text-xs font-bold uppercase tracking-wider text-amber-700">Tier 3: 50–69%</span>
          <p className="text-2xl font-black text-slate-900 mt-2">{distribution?.tier50To69 || 0}</p>
          <p className="text-xs text-slate-500 mt-1">Moderate fit</p>
        </button>

        <button
          onClick={() => setSelectedTier(selectedTier === 'below_50' ? '' : 'below_50')}
          className={`rounded-2xl p-5 border text-left transition ${
            selectedTier === 'below_50' ? 'border-rose-500 bg-rose-50/60 ring-2 ring-rose-500' : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <span className="text-xs font-bold uppercase tracking-wider text-rose-700">Below 50%</span>
          <p className="text-2xl font-black text-slate-900 mt-2">{distribution?.tierBelow50 || 0}</p>
          <p className="text-xs text-slate-500 mt-1">Mandatory check failed</p>
        </button>
      </div>

      {/* Candidates List with Explainable Match Result */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Matched Candidates ({matches.length})
            </h2>
            <p className="text-xs text-slate-500">
              {selectedTier ? `Filtered by ${selectedTier}` : 'All candidates ranked by project-to-requirement intelligence'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {selectedCandidates.length > 0 && (
              <button
                onClick={() => setIsRevealModalOpen(true)}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm"
              >
                <Eye className="h-4 w-4" /> Reveal {selectedCandidates.length} Selected Profiles
              </button>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {matches.map((m) => (
            <div
              key={m.matchId}
              className={`rounded-xl border p-5 transition ${
                m.isRevealed ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  {!m.isRevealed && activePackage && (
                    <input
                      type="checkbox"
                      checked={selectedCandidates.includes(m.candidateId)}
                      onChange={() => toggleSelectCandidate(m.candidateId)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600"
                    />
                  )}

                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">{m.candidateName}</h3>
                      <Badge variant={m.mandatoryPassed ? 'strong' : 'danger'}>
                        {m.mandatoryPassed ? 'Mandatory Checks Passed' : 'Mandatory Check Failed'}
                      </Badge>
                      {m.isRevealed ? (
                        <Badge variant="success">Profile Revealed</Badge>
                      ) : (
                        <Badge variant="neutral">Contact Hidden</Badge>
                      )}
                      {m.appliedViaJobAssist && (
                        <Badge variant="info">Applied via Job Assist (Free Reveal)</Badge>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {m.currentTitle} • {m.totalExperienceYears} yrs experience • {m.currentCity}
                    </p>
                    {m.isRevealed && (
                      <p className="text-xs text-emerald-800 font-semibold mt-1">
                        Email: {m.email} • Phone: {m.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div className="text-right">
                  <div className="inline-flex items-baseline gap-1">
                    <span className="text-2xl font-black text-slate-900">{m.overallScore}%</span>
                    <span className="text-xs font-semibold text-slate-500">Match</span>
                  </div>
                </div>
              </div>

              {/* Explainable Skill Matching Reason */}
              <div className="mt-4 pt-3 border-t border-slate-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Project-to-Requirement Evidence:
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                  {m.skillMatches?.map((sm: any, idx: number) => (
                    <div key={idx} className="rounded-lg bg-slate-50 p-2.5 border border-slate-200">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-slate-800">{sm.skillName}</span>
                        <Badge variant={sm.ruleSatisfied ? 'success' : 'danger'}>
                          {sm.ruleSatisfied ? 'Satisfied' : 'Not Satisfied'}
                        </Badge>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-600">{sm.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Package Purchase Modal */}
      <Modal
        isOpen={isPackageModalOpen}
        onClose={() => setIsPackageModalOpen(false)}
        title="Purchase Candidate Profile Package"
        subtitle="Unused profile allowance cannot be transferred to another requirement"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
              <span className="text-xs font-bold text-indigo-700 uppercase">Package 30</span>
              <div className="text-2xl font-black text-indigo-900 mt-1">₹999</div>
              <p className="text-xs text-slate-600 mt-2">Up to 30 candidate profile reveals (+ 18% GST)</p>
              <button
                onClick={() => handlePurchasePackage('pkg_30')}
                className="mt-4 w-full rounded-lg bg-indigo-600 py-2 text-xs font-bold text-white hover:bg-indigo-700"
              >
                Select Package 30
              </button>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
              <span className="text-xs font-bold text-emerald-700 uppercase">Package 50</span>
              <div className="text-2xl font-black text-emerald-900 mt-1">₹1,260</div>
              <p className="text-xs text-slate-600 mt-2">Up to 50 candidate profile reveals (+ 18% GST)</p>
              <button
                onClick={() => handlePurchasePackage('pkg_50')}
                className="mt-4 w-full rounded-lg bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Select Package 50
              </button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Reveal Confirmation Modal */}
      <Modal
        isOpen={isRevealModalOpen}
        onClose={() => setIsRevealModalOpen(false)}
        title="Confirm Profile Reveal"
        subtitle={`Deducts ${selectedCandidates.length} profile(s) from active package quota`}
      >
        <div className="space-y-4 text-xs text-slate-700">
          <p>
            You are revealing <strong>{selectedCandidates.length}</strong> candidate profile(s).
          </p>
          <p>
            Active package allowance remaining: <strong>{remainingAllowance}</strong>
          </p>
          <div className="rounded-lg bg-amber-50 p-3 border border-amber-200 text-amber-800">
            Important: Candidate identities and contact details will be fully unlocked. Once revealed under this requirement, you will never be charged again for these candidates under this opening.
          </div>
          <button
            onClick={handleRevealSelected}
            disabled={revealing}
            className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
          >
            {revealing ? 'Revealing...' : 'Confirm & Reveal Selected Profiles'}
          </button>
        </div>
      </Modal>
    </div>
  );
};
