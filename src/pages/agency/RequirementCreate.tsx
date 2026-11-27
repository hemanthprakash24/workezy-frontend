import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { agencyApi } from '../../api/agencyApi';
import { Sparkles, ArrowLeft, Plus, Trash2, CheckCircle2 } from 'lucide-react';

export const RequirementCreate: React.FC = () => {
  const navigate = useNavigate();
  const [clients, setClients] = useState<any[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [clientId, setClientId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [minExp, setMinExp] = useState(3);
  const [maxExp, setMaxExp] = useState(7);
  const [location, setLocation] = useState('Bengaluru');
  const [openToRemote, setOpenToRemote] = useState(true);
  const [minSalaryLPA, setMinSalaryLPA] = useState(15);
  const [maxSalaryLPA, setMaxSalaryLPA] = useState(25);
  const [noticePeriodMax, setNoticePeriodMax] = useState(30);

  // Recruiter-Controlled Skill Matching Rules
  const [skills, setSkills] = useState<Array<{
    skillName: string;
    matchRule: 'mandatory_current_project' | 'mandatory_current_or_previous' | 'preferred_current_or_previous' | 'additional_general';
    weight: number;
    minYearsExperience: number;
  }>>([
    { skillName: 'Java', matchRule: 'mandatory_current_project', weight: 10, minYearsExperience: 3 },
    { skillName: 'Spring Boot', matchRule: 'mandatory_current_or_previous', weight: 8, minYearsExperience: 2 },
    { skillName: 'AWS', matchRule: 'additional_general', weight: 6, minYearsExperience: 1 },
  ]);

  useEffect(() => {
    agencyApi.getClients().then((res) => {
      if (res.data.success && res.data.clients.length > 0) {
        setClients(res.data.clients);
        setClientId(res.data.clients[0]._id);
      }
    });
  }, []);

  const handleAnalyzeJD = async () => {
    if (!title || !description) {
      alert('Please enter a job title and description first.');
      return;
    }

    try {
      setAnalyzing(true);
      const res = await agencyApi.analyzeJd(title, description);
      if (res.data.success) {
        const analysis = res.data.analysis;
        setMinExp(analysis.minExperienceYears);
        setMaxExp(analysis.maxExperienceYears);
        setLocation(analysis.location || 'Bengaluru');
        setOpenToRemote(analysis.openToRemote);

        if (analysis.extractedSkills && analysis.extractedSkills.length > 0) {
          setSkills(
            analysis.extractedSkills.map((sk: any) => ({
              skillName: sk.skillName,
              matchRule: sk.matchRule,
              weight: sk.weight || 8,
              minYearsExperience: sk.minYearsExperience || 2,
            }))
          );
        }
      }
    } catch (err: any) {
      alert(`AI JD analysis error: ${err.message}`);
    } finally {
      setAnalyzing(false);
    }
  };

  const addSkillRow = () => {
    setSkills([
      ...skills,
      { skillName: '', matchRule: 'preferred_current_or_previous', weight: 5, minYearsExperience: 1 },
    ]);
  };

  const removeSkillRow = (idx: number) => {
    setSkills(skills.filter((_, i) => i !== idx));
  };

  const updateSkill = (idx: number, field: string, val: any) => {
    const updated = [...skills];
    (updated[idx] as any)[field] = val;
    setSkills(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId) {
      alert('Please select or add a client.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await agencyApi.createRequirement({
        clientId,
        title,
        description,
        minExperienceYears: minExp,
        maxExperienceYears: maxExp,
        location,
        openToRemote,
        minSalaryLPA,
        maxSalaryLPA,
        noticePeriodDaysMax: noticePeriodMax,
        skills: skills.filter((s) => s.skillName.trim() !== ''),
      });

      if (res.data.success) {
        alert('Requirement activated successfully using 1 requirement slot!');
        navigate(`/agency/requirements/${res.data.requirement._id}`);
      }
    } catch (err: any) {
      alert(`Error creating requirement: ${err.response?.data?.message || err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <button
        onClick={() => navigate('/agency')}
        className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Dashboard
      </button>

      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="border-b border-slate-100 pb-4 mb-6">
          <h1 className="text-xl font-bold text-slate-900">Create Client Requirement</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Activating this requirement will consume 1 available requirement slot (30-day lifecycle).
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Client Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Client Name:</label>
            <select
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-2.5 text-sm"
              required
            >
              <option value="">Select Client</option>
              {clients.map((c) => (
                <option key={c._id} value={c._id}>{c.clientName} ({c.industry || 'IT'})</option>
              ))}
            </select>
          </div>

          {/* Job Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Job Title:</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Senior Java Microservices Lead"
              className="w-full rounded-xl border border-slate-300 p-2.5 text-sm"
              required
            />
          </div>

          {/* JD Text */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-bold text-slate-700">Job Description (JD):</label>
              <button
                type="button"
                onClick={handleAnalyzeJD}
                disabled={analyzing}
                className="flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {analyzing ? 'AI Analyzing JD...' : 'Analyze JD with AI Intelligence'}
              </button>
            </div>
            <textarea
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Paste raw JD here. Our AI will automatically extract mandatory skills and project-level requirements."
              className="w-full rounded-xl border border-slate-300 p-3 text-sm"
              required
            />
          </div>

          {/* Experience, Location & Salary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Min Exp (Yrs):</label>
              <input
                type="number"
                min={0}
                value={minExp}
                onChange={(e) => setMinExp(parseInt(e.target.value) || 0)}
                className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Max Exp (Yrs):</label>
              <input
                type="number"
                min={0}
                value={maxExp}
                onChange={(e) => setMaxExp(parseInt(e.target.value) || 0)}
                className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Location:</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              />
            </div>
          </div>

          {/* Recruiter-Controlled Skill Rules */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
            <div className="flex justify-between items-center mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Recruiter-Controlled Skill Matching Rules</h3>
                <p className="text-xs text-slate-500">
                  Enforces project-level constraints. A candidate must satisfy all mandatory conditions to pass.
                </p>
              </div>
              <button
                type="button"
                onClick={addSkillRow}
                className="flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700"
              >
                <Plus className="h-3.5 w-3.5" /> Add Skill Rule
              </button>
            </div>

            <div className="space-y-3">
              {skills.map((sk, idx) => (
                <div key={idx} className="flex flex-col sm:flex-row items-center gap-3 bg-white p-3 rounded-lg border border-slate-200">
                  <input
                    type="text"
                    value={sk.skillName}
                    onChange={(e) => updateSkill(idx, 'skillName', e.target.value)}
                    placeholder="Skill Name (e.g. Java)"
                    className="w-full sm:w-1/3 rounded-lg border border-slate-200 p-2 text-xs font-semibold"
                    required
                  />

                  <select
                    value={sk.matchRule}
                    onChange={(e) => updateSkill(idx, 'matchRule', e.target.value)}
                    className="w-full sm:w-1/2 rounded-lg border border-slate-200 p-2 text-xs"
                  >
                    <option value="mandatory_current_project">Mandatory in Current Project</option>
                    <option value="mandatory_current_or_previous">Mandatory in Current or Previous Project</option>
                    <option value="preferred_current_or_previous">Preferred in Projects</option>
                    <option value="additional_general">General Knowledge Accepted (Additional)</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => removeSkillRow(idx)}
                    className="p-1.5 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700 transition shadow-md shadow-indigo-600/20"
          >
            {submitting ? 'Activating Requirement...' : 'Activate Requirement & Run Matching'}
          </button>
        </form>
      </div>
    </div>
  );
};
