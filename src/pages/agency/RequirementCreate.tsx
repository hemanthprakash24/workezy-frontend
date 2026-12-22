import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { agencyApi } from '../../api/agencyApi';
import { useAuthStore } from '../../store/authStore';
import { LocationCombobox } from '../../components/LocationCombobox';
import { GlobalLoadingModal } from '../../components/GlobalLoadingModal';
import {
  Sparkles,
  ArrowLeft,
  Plus,
  Trash2,
  UploadCloud,
  FileText,
  Tag,
  CheckCircle2,
  X,
  RefreshCw,
  Sliders,
  Shield,
  Building,
  AlertTriangle,
  Star,
  Search,
  Check,
  HelpCircle,
} from 'lucide-react';

export interface SkillRow {
  skillName: string;
  matchRule: 'mandatory_current_project' | 'mandatory_current_or_previous' | 'preferred_current_or_previous' | 'additional_general';
  weight: number;
  minYearsExperience: number;
  synonyms: string[];
  newSynonymInput?: string;
  resolvingSynonyms?: boolean;
  groupType?: 'single' | 'or_alternative' | 'and_composite';
  groupId?: string;
  acceptableAlternatives?: string[];
  newAlternativeInput?: string;
  compositeSkills?: string[];
  parentTechnology?: string;
  allowTechnicalEvidenceToSatisfyMandatory?: boolean;
  rawSnippet?: string;
  skillCategory?: string;
  confidence?: 'high' | 'medium' | 'low';
  needsReview?: boolean;
  recruiterModified?: boolean;
  extractedPriority?: 'explicit_mandatory' | 'recommended_mandatory' | 'required' | 'preferred' | 'supporting' | 'needs_confirmation';
  recommendedPriority?: 'explicit_mandatory' | 'recommended_mandatory' | 'required' | 'preferred' | 'supporting' | 'needs_confirmation';
  classificationReason?: string;
  recruiterConfirmedPriority?: 'mandatory' | 'required' | 'preferred' | 'supporting';
  section?: string;
  parentSkill?: string;
  needsConfirmation?: boolean;
}

export interface AISuggestion {
  id: string;
  text: string;
  type: 'exact_synonym' | 'or_alternative' | 'related_tech' | 'missing_skill';
  targetSkillName?: string;
  description?: string;
}

export const RequirementCreate: React.FC = () => {
  const navigate = useNavigate();
  const inlineInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [clients, setClients] = useState<any[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Client Selection & Confidentiality Mode
  // 1 = Select Existing Client, 2 = Add New Client, 3 = Confidential Client
  const [clientMode, setClientMode] = useState<'existing' | 'new' | 'confidential'>('existing');
  const [clientId, setClientId] = useState('');
  const [newClientName, setNewClientName] = useState('');
  const [newClientIndustry, setNewClientIndustry] = useState('');
  const [savingNewClient, setSavingNewClient] = useState(false);
  const [newClientError, setNewClientError] = useState<string | null>(null);

  // Ingestion Mode: File Upload vs Text Paste
  const [ingestMode, setIngestMode] = useState<'upload' | 'paste'>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileUploading, setFileUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [jdDocument, setJdDocument] = useState<any | null>(null);

  // AI Analysis State
  const [analysisStatus, setAnalysisStatus] = useState<'idle' | 'analyzing' | 'completed' | 'failed'>('idle');
  const [analysisStage, setAnalysisStage] = useState<string>('');
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysisProviderUsed, setAnalysisProviderUsed] = useState<string | null>(null);

  // Form State (Default to null/empty when unspecified in JD)
  const [title, setTitle] = useState('');
  const [lastAutoTitle, setLastAutoTitle] = useState('');
  const [alternateDesignations, setAlternateDesignations] = useState<string[]>([]);
  const [newDesignationInput, setNewDesignationInput] = useState('');
  const [suggestingDesignations, setSuggestingDesignations] = useState(false);
  const [designationFeedback, setDesignationFeedback] = useState<{
    type: 'success' | 'info' | 'error';
    message: string;
  } | null>(null);
  const [designationConfidence, setDesignationConfidence] = useState<'high' | 'medium' | 'low' | null>(null);
  const [designationDiscrepancy, setDesignationDiscrepancy] = useState<{ detected: boolean; message?: string } | null>(null);
  const [description, setDescription] = useState('');
  const [minExp, setMinExp] = useState<number | null>(null);
  const [maxExp, setMaxExp] = useState<number | null>(null);
  const [isExperienceUnspecified, setIsExperienceUnspecified] = useState(false);
  const [experienceConflict, setExperienceConflict] = useState<any>(null);
  const [experienceStatements, setExperienceStatements] = useState<string[]>([]);
  const [conflictWarnings, setConflictWarnings] = useState<Array<{ code: string; severity: string; message: string; resolved?: boolean }>>([]);
  const [location, setLocation] = useState('');
  const [openToRemote, setOpenToRemote] = useState(false);
  const [sourceCurrentLocation, setSourceCurrentLocation] = useState('');
  const [preferredRelocationLocation, setPreferredRelocationLocation] = useState('');
  const [workMode, setWorkMode] = useState<'onsite' | 'remote' | 'hybrid' | 'unspecified'>('unspecified');
  const [minSalaryLPA, setMinSalaryLPA] = useState<number | null>(null);
  const [maxSalaryLPA, setMaxSalaryLPA] = useState<number | null>(null);
  const [noticePeriodMax, setNoticePeriodMax] = useState<number | null>(null);
  const [shiftRequirements, setShiftRequirements] = useState('');
  const [workingDays, setWorkingDays] = useState('');
  const [interviewRequirements, setInterviewRequirements] = useState('');
  const [languageRequirements, setLanguageRequirements] = useState('');
  const [isFresherEligible, setIsFresherEligible] = useState(false);
  const [employmentType, setEmploymentType] = useState<'full_time' | 'contract' | 'any'>('full_time');
  const [diversityPreference, setDiversityPreference] = useState<'open' | 'women'>('open');
  const [targetCompanies, setTargetCompanies] = useState<string[]>([]);
  const [newTargetCompany, setNewTargetCompany] = useState('');
  const [targetProjectNames, setTargetProjectNames] = useState<string[]>([]);
  const [newTargetProjectName, setNewTargetProjectName] = useState('');
  const [experienceCountMode, setExperienceCountMode] = useState<'include_related_consultant' | 'current_track_only' | 'total_experience'>('include_related_consultant');
  const [consultantProfilePreference, setConsultantProfilePreference] = useState<'any' | 'technical_consultant' | 'techno_functional_consultant' | 'functional_consultant'>('any');
  const [minTechnicalPercent, setMinTechnicalPercent] = useState<string>('');
  const [minClientFacingPercent, setMinClientFacingPercent] = useState<string>('');
  const [customEducationInput, setCustomEducationInput] = useState('');
  const [customEducationField, setCustomEducationField] = useState('');
  const [recruiterModified, setRecruiterModified] = useState(false);

  // Universal Intelligence Extraction Metadata
  const [domain, setDomain] = useState<string>('it_software');
  const [domainDisplayName, setDomainDisplayName] = useState<string>('Software Engineering & IT');
  const [jobFamily, setJobFamily] = useState<string>('Full Stack Development');
  const [ehriScore, setEhriScore] = useState<number | null>(null);
  const [requiresRecruiterReview, setRequiresRecruiterReview] = useState(false);
  const [criticalWarnings, setCriticalWarnings] = useState<string[]>([]);
  const [recruiterAdvisory, setRecruiterAdvisory] = useState<string | null>(null);
  const [recruiterReviewConfirmed, setRecruiterReviewConfirmed] = useState(false);
  const [educationList, setEducationList] = useState<any[]>([]);
  const [certificationList, setCertificationList] = useState<any[]>([]);

  // Single Keyword Container (Naukri UX) State
  const [inlineInput, setInlineInput] = useState('');
  const [keywordSearch, setKeywordSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'mandatory' | 'optional'>('all');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('all');
  const [activeConfigIndex, setActiveConfigIndex] = useState<number | null>(null);
  const [expandedPriorityIdx, setExpandedPriorityIdx] = useState<number | null>(null);
  const [aiSuggestions, setAiSuggestions] = useState<AISuggestion[]>([]);
  const [typoSuggestion, setTypoSuggestion] = useState<{
    canonicalName: string;
    enteredPhrase: string;
    confidence: number;
    message: string;
  } | null>(null);

  // Skills start empty until AI analysis extracts from JD or recruiter adds manually
  const [skills, setSkills] = useState<SkillRow[]>([]);
  const [search] = useSearchParams();
  const reviewId = search.get('review') || '';
  const { user } = useAuthStore();
  const isAuthorizedAdminTester = user?.role === 'super_admin';
  const [ready,setReady] = useState(!reviewId);
  const [loadError,setLoadError] = useState('');
  const started = useRef(false);
  useEffect(() => {
    let current = true;
    loadClients();
    if (reviewId) agencyApi.getRequirementDetail(reviewId).then(({data}) => {
      if (!current) return;
      if (!data.activePackage) throw new Error('Talent Search activation is required.');
      const r = data.requirement;
      setTitle(r.title);
      setDescription(r.description);
      setClientMode(r.isConfidential ? 'confidential' : 'existing');
      setClientId(r.clientId?._id || r.clientId || '');
      setSkills((data.skills || []).map((s:any) => ({...s, synonyms:s.synonyms || [], acceptableAlternatives:s.acceptableAlternatives || [], compositeSkills:s.compositeSkills || []})));
      setReady(true);
    }).catch(e => { if (current) setLoadError(e.response?.data?.message || e.message); });
    return () => {current=false;};
  }, [reviewId]);
  useEffect(() => {
    if (ready && reviewId && !started.current) {
      started.current = true;
      void handleAnalyzeJD();
    }
  },[ready,reviewId]);

  const [clientsError, setClientsError] = useState<string | null>(null);

  const loadClients = () => {
    setClientsError(null);
    agencyApi
      .getClients()
      .then((res) => {
        if (res.data.success && Array.isArray(res.data.clients)) {
          setClients(res.data.clients);
          if (!reviewId && !clientId && res.data.clients.length > 0) {
            setClientId(res.data.clients[0]._id);
          }
        }
      })
      .catch((err: any) => {
        setClientsError(err.response?.data?.message || err.message || 'Failed to load clients.');
      });
  };

  // Handle "+ Add New Client" inline submission
  const handleAddNewClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName.trim()) {
      setNewClientError('Client name is required.');
      return;
    }

    try {
      setSavingNewClient(true);
      setNewClientError(null);
      const res = await agencyApi.createClient({
        clientName: newClientName.trim(),
        industry: newClientIndustry.trim() || 'Technology',
      });

      if (res.data.success && res.data.client) {
        const created = res.data.client;
        setClients([created, ...clients]);
        setClientId(created._id);
        setClientMode('existing');
        setNewClientName('');
        setNewClientIndustry('');
        alert(`Client '${created.clientName}' added and selected successfully!`);
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to add client.';
      setNewClientError(msg);
    } finally {
      setSavingNewClient(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const validateAndUploadFile = async (file: File) => {
    setUploadError(null);
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!['pdf', 'docx', 'doc'].includes(ext)) {
      setUploadError('Unsupported file format. Please upload a PDF, DOC, or DOCX document.');
      return;
    }
    if (file.size === 0) {
      setUploadError('The selected file is empty (0 bytes).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File exceeds the maximum 10 MB size limit.');
      return;
    }

    setSelectedFile(file);
    setUploadProgress(0);
    try {
      setFileUploading(true);
      const formData = new FormData();
      formData.append('jdFile', file);
      formData.append('analyzeNow', 'false');
      if (title.trim()) {
        formData.append('title', title.trim());
      }

      const res = await agencyApi.uploadJd(formData, (pct) => setUploadProgress(pct));
      if (res.data.success) {
        setUploadedFileName(file.name);
        setJdDocument(res.data.jdDocument || {
          filename: file.name,
          mimeType: file.type,
          fileSize: file.size,
        });
        setDescription(res.data.extractedText || '');
        setAnalysisStatus('idle');
        setAnalysisError(null);
        setRecruiterReviewConfirmed(false);
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to upload or read JD document.';
      setUploadError(msg);
      setSelectedFile(null);
      setUploadedFileName('');
      setJdDocument(null);
    } finally {
      setFileUploading(false);
    }
  };

  // Handle JD File Selection & Upload
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await validateAndUploadFile(file);
    e.target.value = '';
  };

  const handleRemoveUploadedFile = () => {
    setSelectedFile(null);
    setUploadedFileName('');
    setJdDocument(null);
    setUploadProgress(0);
    setUploadError(null);
    setDescription('');
    setAnalysisStatus('idle');
    setAnalysisError(null);
  };

  // Handle Explicit Designation-Led AI Analysis
  const handleAnalyzeJD = async () => {
    if (!title.trim()) {
      setAnalysisError('Please enter the Primary Job Designation before running AI analysis.');
      return;
    }
    if (!description.trim()) {
      setAnalysisError('Please upload a valid JD document (or paste JD text) first.');
      return;
    }

    try {
      setAnalyzing(true);
      setAnalysisStatus('analyzing');
      setAnalysisError(null);
      setAnalysisStage('Reading primary designation and JD content...');

      setTimeout(() => {
        setAnalysisStage((prev) =>
          prev === 'Reading primary designation and JD content...'
            ? 'Running AI Designation & Skill Intelligence...'
            : prev
        );
      }, 350);

      let res = await agencyApi.analyzeJd(title.trim(), description, true, reviewId);
      if (res.data.async) {
        const jobId = res.data.jobId;
        for(let i=0; i<60 && !res.data.analysis; i++) {
          await new Promise(done=>setTimeout(done,2000));
          res = await agencyApi.getJdAnalyzeStatus(jobId);
          if (res.data.errorMessage) throw new Error(res.data.errorMessage);
        }
      }
      if (res.data.success && res.data.analysis) {
        setAnalysisStage('Validating extracted schema and conflict rules...');
        applyAnalysisToForm(res.data.analysis);
        setAnalysisStatus('completed');
        setAnalysisProviderUsed(res.data.analysis.providerUsed || 'ai_provider');
      } else {
        throw new Error(res.data.message || 'AI analysis returned an empty response.');
      }
    } catch (err: any) {
      setAnalysisStatus('failed');
      setAnalysisError(err.response?.data?.message || err.message || 'AI JD analysis failed. You can retry without re-uploading.');
    } finally {
      setAnalyzing(false);
      setAnalysisStage('');
    }
  };

  const applyAnalysisToForm = (analysis: any) => {
    // Primary Designation is recruiter-owned: NEVER silently overwrite a manually entered designation
    if (!title.trim() && analysis.title) {
      setTitle(analysis.title);
      setLastAutoTitle(analysis.title);
    }
    setDesignationConfidence(analysis.designationConfidence || 'medium');
    setDesignationDiscrepancy(analysis.designationDiscrepancy || { detected: false });

    if (analysis.alternateDesignations && Array.isArray(analysis.alternateDesignations)) {
      setAlternateDesignations(analysis.alternateDesignations);
    } else if (title.trim() || analysis.title) {
      agencyApi.resolveSynonyms(reviewId, undefined, title.trim() || analysis.title).then((r) => {
        if (r.data.designationSynonyms) {
          setAlternateDesignations(r.data.designationSynonyms);
        }
      });
    }

    // Domain & Taxonomy
    if (analysis.domain) setDomain(analysis.domain);
    if (analysis.domainDisplayName) setDomainDisplayName(analysis.domainDisplayName);
    if (analysis.jobFamily) setJobFamily(analysis.jobFamily);

    // Experience & Salary: strictly respect nullability
    if (analysis.minExperienceYears !== undefined) setMinExp(analysis.minExperienceYears);
    if (analysis.maxExperienceYears !== undefined) setMaxExp(analysis.maxExperienceYears);
    if (analysis.minSalaryLPA !== undefined) setMinSalaryLPA(analysis.minSalaryLPA);
    if (analysis.maxSalaryLPA !== undefined) setMaxSalaryLPA(analysis.maxSalaryLPA);
    if (analysis.noticePeriodDaysMax !== undefined) setNoticePeriodMax(analysis.noticePeriodDaysMax);
    if (analysis.isExperienceUnspecified !== undefined) {
      setIsExperienceUnspecified(Boolean(analysis.isExperienceUnspecified));
    }
    setExperienceConflict(analysis.experienceConflict || null);
    setExperienceStatements(analysis.experienceStatements || []);
    setConflictWarnings(Array.isArray(analysis.conflictWarnings) ? analysis.conflictWarnings : []);

    // Additional JD attributes
    setWorkMode(analysis.workMode || 'unspecified');
    setShiftRequirements(analysis.shiftRequirements || '');
    setWorkingDays(analysis.workingDays || '');
    setInterviewRequirements(analysis.interviewRequirements || '');
    setLanguageRequirements(
      Array.isArray(analysis.languageRequirements) ? analysis.languageRequirements.join(', ') : ''
    );
    setIsFresherEligible(Boolean(analysis.isFresherEligible));
    if (analysis.employmentType) setEmploymentType(analysis.employmentType);

    // Location: strictly respect nullability (never populate default city if absent)
    setLocation(analysis.location || '');
    if (analysis.openToRemote !== undefined) setOpenToRemote(Boolean(analysis.openToRemote));

    // Reliability & Review Gate
    if (analysis.reliability) {
      setEhriScore(analysis.reliability.ehriScore);
      setRequiresRecruiterReview(Boolean(analysis.reliability.requiresRecruiterReview));
      setCriticalWarnings(analysis.reliability.criticalWarnings || []);
      setRecruiterAdvisory(analysis.reliability.advisoryMessage || null);
    }

    // Education & Certifications
    if (Array.isArray(analysis.educationRequirements)) {
      setEducationList(analysis.educationRequirements);
    }
    if (Array.isArray(analysis.certificationRequirements)) {
      setCertificationList(analysis.certificationRequirements);
    }

    // Skills: Newly extracted AI skills start initially optional as per spec
    if (analysis.extractedSkills && Array.isArray(analysis.extractedSkills) && analysis.extractedSkills.length > 0) {
      const flattenedSkills: SkillRow[] = [];
      const seenCompact = new Set<string>();

      const addSingleSkill = (s: SkillRow) => {
        const c = toCompactKey(s.skillName);
        if (!seenCompact.has(c)) {
          seenCompact.add(c);
          flattenedSkills.push(s);
        }
      };

      for (const sk of analysis.extractedSkills) {
        const lower = (sk.skillName || '').toLowerCase().trim();

        // Filter out multi-cloud alternatives (Azure, GCP) from AWS Cloud Architecture
        let alternatives = Array.isArray(sk.acceptableAlternatives) ? [...sk.acceptableAlternatives] : [];
        if (lower.includes('aws cloud architecture') || (lower.includes('aws') && lower.includes('architect'))) {
          alternatives = alternatives.filter(
            (a) => !/\b(azure|microsoft\s*azure|gcp|google\s*cloud|google\s*cloud\s*platform)\b/i.test(a)
          );
        }

        const baseGroupType = alternatives.length > 0 ? 'or_alternative' : 'single';

        const isMandatory = sk.matchRule === 'mandatory_current_project' || sk.matchRule === 'mandatory_current_or_previous';
        const baseItem: SkillRow = {
          skillName: sk.skillName,
          matchRule: isMandatory ? sk.matchRule : 'preferred_current_or_previous',
          weight: sk.weight || (isMandatory ? 10 : 6),
          minYearsExperience: sk.minYearsExperience || 0,
          synonyms: Array.isArray(sk.synonyms) ? sk.synonyms : [],
          groupType: baseGroupType,
          acceptableAlternatives: alternatives,
          compositeSkills: Array.isArray(sk.compositeSkills) ? sk.compositeSkills : [],
          parentTechnology: sk.parentTechnology,
          parentSkill: sk.parentSkill,
          section: sk.section,
          rawSnippet: sk.rawSnippet,
          skillCategory: sk.skillCategory || 'functional',
          confidence: sk.confidence || 'medium',
          needsReview: Boolean(sk.needsReview),
          extractedPriority: sk.extractedPriority,
          recommendedPriority: sk.recommendedPriority,
          classificationReason: sk.classificationReason,
          recruiterConfirmedPriority: isMandatory ? 'mandatory' : undefined,
          recruiterModified: false,
          newSynonymInput: '',
          newAlternativeInput: '',
        };

        // Pattern 1: Amazon ECS / EKS
        if (/\b(ecs\s*[\/\&]\s*eks|amazon\s+ecs\s*[\/\&]\s*eks)\b/i.test(lower)) {
          addSingleSkill({ ...baseItem, skillName: 'Amazon ECS', synonyms: ['ECS', 'AWS ECS', 'Elastic Container Service'] });
          addSingleSkill({ ...baseItem, skillName: 'Amazon EKS', synonyms: ['EKS', 'AWS EKS', 'Elastic Kubernetes Service'] });
          continue;
        }

        // Pattern 2: Amazon RDS / Aurora / DynamoDB
        if (
          (/\brds\b/i.test(lower) && /\baurora\b/i.test(lower)) ||
          (/\brds\b/i.test(lower) && /\bdynamodb\b/i.test(lower)) ||
          /\brds\s*[\/\&]\s*aurora\s*[\/\&]\s*dynamodb\b/i.test(lower)
        ) {
          addSingleSkill({ ...baseItem, skillName: 'Amazon RDS', synonyms: ['RDS', 'AWS RDS', 'Relational Database Service'] });
          addSingleSkill({ ...baseItem, skillName: 'Amazon Aurora', synonyms: ['Aurora', 'AWS Aurora'] });
          addSingleSkill({ ...baseItem, skillName: 'Amazon DynamoDB', synonyms: ['DynamoDB', 'AWS DynamoDB'] });
          continue;
        }

        // Pattern 3: Amazon EBS / EFS
        if (/\b(ebs\s*[\/\&]\s*efs|amazon\s+ebs\s*[\/\&]\s*efs)\b/i.test(lower)) {
          addSingleSkill({ ...baseItem, skillName: 'Amazon EBS', synonyms: ['EBS', 'AWS EBS', 'Elastic Block Store'] });
          addSingleSkill({ ...baseItem, skillName: 'Amazon EFS', synonyms: ['EFS', 'AWS EFS', 'Elastic File System'] });
          continue;
        }

        // Pattern 4: AWS Networking (VPC, VPN, Direct Connect)
        if (/\b(vpc|networking).*vpn.*direct\s*connect/i.test(lower) || (/\bvpc\b/i.test(lower) && /\bdirect\s*connect\b/i.test(lower))) {
          addSingleSkill({ ...baseItem, skillName: 'Amazon VPC', synonyms: ['VPC', 'AWS VPC', 'Virtual Private Cloud'] });
          addSingleSkill({ ...baseItem, skillName: 'VPN', synonyms: ['Virtual Private Network', 'IPsec VPN', 'Site-to-Site VPN'] });
          addSingleSkill({ ...baseItem, skillName: 'AWS Direct Connect', synonyms: ['Direct Connect', 'AWS Direct Connect'] });
          continue;
        }

        // Pattern 5: AWS Security (IAM, KMS, Secrets Manager)
        if (/\b(security|iam).*kms.*secrets\s*manager/i.test(lower) || (/\biam\b/i.test(lower) && /\bkms\b/i.test(lower))) {
          addSingleSkill({ ...baseItem, skillName: 'AWS IAM', synonyms: ['IAM', 'AWS IAM', 'Identity and Access Management'] });
          addSingleSkill({ ...baseItem, skillName: 'AWS KMS', synonyms: ['KMS', 'AWS KMS', 'Key Management Service'] });
          addSingleSkill({ ...baseItem, skillName: 'AWS Secrets Manager', synonyms: ['Secrets Manager', 'AWS Secrets Manager'] });
          continue;
        }

        // Pattern 6: Cloud Migration Strategy (Rehost, Replatform, Refactor)
        if (/\b(rehost|migration\s*strateg).*replatform.*refactor/i.test(lower) || (/\brehost\b/i.test(lower) && /\breplatform\b/i.test(lower))) {
          addSingleSkill({ ...baseItem, skillName: 'Rehost', synonyms: ['Lift and Shift', 'Rehosting', 'Lift & Shift'] });
          addSingleSkill({ ...baseItem, skillName: 'Replatform', synonyms: ['Lift, Tinker and Shift', 'Replatforming'] });
          addSingleSkill({ ...baseItem, skillName: 'Refactor', synonyms: ['Re-architect', 'Refactoring', 'Cloud Native Redesign'] });
          continue;
        }

        // Normal single skill
        addSingleSkill(baseItem);
      }

      setSkills(previous => [...previous, ...flattenedSkills.filter(s => !previous.some(p => toCompactKey(p.skillName)===toCompactKey(s.skillName)))]);
    }
  };

  // Generate context-aware AI Suggestions
  const generateAISuggestions = (currentSkills: SkillRow[], currentDomain?: string) => {
    const suggestions: AISuggestion[] = [];
    const skillNamesLower = new Set(currentSkills.map((s) => s.skillName.toLowerCase()));

    // 1. IaC Alternatives
    const tfSkill = currentSkills.find((s) => s.skillName.toLowerCase() === 'terraform');
    if (tfSkill) {
      if (!tfSkill.acceptableAlternatives?.some((a) => a.toLowerCase().includes('cloudformation'))) {
        suggestions.push({
          id: 'sug-tf-cfn',
          text: 'AWS CloudFormation',
          type: 'or_alternative',
          targetSkillName: tfSkill.skillName,
          description: 'Alternative IaC tool explicitly mentioned in JD',
        });
      }
      if (!tfSkill.acceptableAlternatives?.some((a) => a.toLowerCase().includes('pulumi'))) {
        suggestions.push({
          id: 'sug-tf-pulumi',
          text: 'Pulumi',
          type: 'or_alternative',
          targetSkillName: tfSkill.skillName,
          description: 'Modern IaC alternative (Requires recruiter approval)',
        });
      }
    }

    // 2. Multi-Cloud Platform Suggestions (Related Technology, NOT an automatic OR alternative for AWS)
    const awsArch = currentSkills.find(
      (s) => s.skillName.toLowerCase().includes('aws cloud architecture') || s.skillName.toLowerCase() === 'aws'
    );
    if (awsArch && !skillNamesLower.has('microsoft azure') && !skillNamesLower.has('azure')) {
      suggestions.push({
        id: 'sug-azure',
        text: 'Microsoft Azure',
        type: 'related_tech',
        description: 'Multi-cloud platform (Add as optional keyword if multi-cloud is desired)',
      });
    }

    // 3. Related DevOps Tools
    if (!skillNamesLower.has('docker') && (currentDomain === 'cloud_devops' || skillNamesLower.has('kubernetes'))) {
      suggestions.push({
        id: 'sug-docker',
        text: 'Docker',
        type: 'related_tech',
        description: 'Containerization tool commonly paired with cloud infrastructure',
      });
    }

    if (!skillNamesLower.has('prometheus') && (currentDomain === 'cloud_devops' || skillNamesLower.has('amazon cloudwatch'))) {
      suggestions.push({
        id: 'sug-prom',
        text: 'Prometheus',
        type: 'related_tech',
        description: 'Monitoring & alerting tool mentioned in JD',
      });
    }

    setAiSuggestions(suggestions);
  };

  // AI Suggestion Actions: Accept / Dismiss
  const acceptSuggestion = (sug: AISuggestion) => {
    if (sug.type === 'or_alternative' && sug.targetSkillName) {
      setSkills(
        skills.map((sk) => {
          if (sk.skillName.toLowerCase() === sug.targetSkillName!.toLowerCase()) {
            const existingAlts = sk.acceptableAlternatives || [];
            if (!existingAlts.some((a) => a.toLowerCase() === sug.text.toLowerCase())) {
              return {
                ...sk,
                groupType: 'or_alternative',
                acceptableAlternatives: [...existingAlts, sug.text],
              };
            }
          }
          return sk;
        })
      );
    } else {
      // Add as ordinary keyword chip, initially optional
      if (!skills.some((s) => s.skillName.toLowerCase() === sug.text.toLowerCase())) {
        setSkills([
          ...skills,
          {
            skillName: sug.text,
            matchRule: 'preferred_current_or_previous',
            weight: 6,
            minYearsExperience: 0,
            synonyms: [],
            groupType: 'single',
            acceptableAlternatives: [],
            compositeSkills: [],
            newSynonymInput: '',
            newAlternativeInput: '',
          },
        ]);
      }
    }
    setAiSuggestions(aiSuggestions.filter((s) => s.id !== sug.id));
  };

  const dismissSuggestion = (id: string) => {
    setAiSuggestions(aiSuggestions.filter((s) => s.id !== id));
  };

  // Compact key helper for spacing and punctuation invariance
  const toCompactKey = (s: string) => {
    let cleaned = (s || '').toLowerCase().trim();
    if (cleaned.includes('.net') || cleaned.includes('dot net')) {
      cleaned = cleaned.replace(/\.net/g, 'dotnet').replace(/dot\s*net/g, 'dotnet');
    }
    if (cleaned.includes('c++') || cleaned.includes('c plus plus')) {
      cleaned = cleaned.replace(/c\+\+/g, 'cpp').replace(/c\s*plus\s*plus/g, 'cpp');
    }
    if (cleaned.includes('c#') || cleaned.includes('c-sharp')) {
      cleaned = cleaned.replace(/c#/g, 'csharp').replace(/c-sharp/g, 'csharp');
    }
    return cleaned.replace(/[^a-z0-9]/g, '');
  };

  // Extract multi-word tokens respecting double/single quotes and Boolean operators
  const parseKeywordsWithQuotes = (rawText: string): string[] => {
    if (!rawText || !rawText.trim()) return [];
    // If Boolean operators/parens are present, strip parens/operators safely while keeping quoted phrases intact
    const tokens: string[] = [];
    const regex = /(?:\"((?:\\.|[^\"])*)\"|'((?:\\.|[^'])*)'|([^,;\n\r()]+))/g;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(rawText)) !== null) {
      if (match[1] !== undefined || match[2] !== undefined) {
        const quotedPhrase = (match[1] ?? match[2] ?? '').replace(/\\(.)/g, '$1').trim();
        if (quotedPhrase.length >= 2) tokens.push(quotedPhrase);
        continue;
      }
      const rawPart = (match[3] || '').trim();
      if (!rawPart) continue;
      // Split unquoted chunk on standalone Boolean operators AND / OR / NOT
      const subParts = rawPart
        .split(/\s+(?:AND|OR|NOT)\s+|^(?:AND|OR|NOT)\s+|\s+(?:AND|OR|NOT)$/i)
        .map((p) => p.trim())
        .filter((p) => p.length >= 2 && !/^(AND|OR|NOT)$/i.test(p));
      tokens.push(...subParts);
    }
    return tokens;
  };

  // Single Keyword Container: Add Token(s) with Universal Canonical Normalization
  const addKeywordsFromText = async (rawText: string) => {
    if (!rawText || !rawText.trim()) return;

    const tokens = parseKeywordsWithQuotes(rawText);
    if (tokens.length === 0) return;

    try {
      if (!reviewId) {
        fallbackLocalAdd(tokens);
        setInlineInput('');
        return;
      }
      const res = await agencyApi.normalizeSkills({requirementId:reviewId, skills: tokens });
      if (res.data.success && Array.isArray(res.data.normalizedSkills)) {
        const newItems: SkillRow[] = [];
        const existingCompact = new Set(skills.map((s) => toCompactKey(s.skillName)));

        for (const item of res.data.normalizedSkills) {
          const canonicalCompact = toCompactKey(item.canonicalName);
          const originalCompact = toCompactKey(item.originalInput);

          // Duplicate prevention via compact key
          if (existingCompact.has(canonicalCompact) || existingCompact.has(originalCompact)) {
            continue;
          }

          // Check if item contains an uncertain typo suggestion for single interactive entries
          if (!item.isCanonical && item.typoSuggestion && tokens.length === 1) {
            setTypoSuggestion(item.typoSuggestion);
            setInlineInput('');
            return;
          }

          existingCompact.add(canonicalCompact);
          existingCompact.add(originalCompact);

          const syns = Array.isArray(item.synonyms) ? [...item.synonyms] : [];
          if (
            item.originalInput &&
            item.originalInput.toLowerCase() !== item.canonicalName.toLowerCase() &&
            !syns.some((s) => s.toLowerCase() === item.originalInput.toLowerCase())
          ) {
            syns.unshift(item.originalInput);
          }

          newItems.push({
            skillName: item.canonicalName,
            matchRule: 'preferred_current_or_previous', // initially optional as per spec
            weight: 6,
            minYearsExperience: 0,
            synonyms: syns,
            // Require explicit recruiter authorization before enabling OR-alternative product substitutes
            groupType: 'single',
            acceptableAlternatives: [],
            compositeSkills: [],
            parentTechnology: item.parentTechnology,
            newSynonymInput: '',
            newAlternativeInput: '',
          });
        }

        if (newItems.length > 0) {
          setSkills((prev) => [...prev, ...newItems]);
        }
      } else {
        fallbackLocalAdd(tokens);
      }
    } catch {
      fallbackLocalAdd(tokens);
    }

    setInlineInput('');
  };

  const fallbackLocalAdd = (tokens: string[]) => {
    const newItems: SkillRow[] = [];
    const existingCompact = new Set(skills.map((s) => toCompactKey(s.skillName)));

    for (const t of tokens) {
      const clean = t.trim();
      const compact = toCompactKey(clean);
      if (clean.length >= 2 && !existingCompact.has(compact)) {
        existingCompact.add(compact);
        newItems.push({
          skillName: clean,
          matchRule: 'preferred_current_or_previous',
          weight: 6,
          minYearsExperience: 0,
          synonyms: [],
          groupType: 'single',
          acceptableAlternatives: [],
          compositeSkills: [],
          newSynonymInput: '',
          newAlternativeInput: '',
        });
      }
    }
    if (newItems.length > 0) {
      setSkills((prev) => [...prev, ...newItems]);
    }
  };

  const acceptTypoSuggestion = (sug: { canonicalName: string; enteredPhrase: string }) => {
    const compact = toCompactKey(sug.canonicalName);
    if (!skills.some((s) => toCompactKey(s.skillName) === compact)) {
      agencyApi.resolveSynonyms(reviewId, sug.canonicalName).then((res) => {
        const syns = res.data.skillSynonyms || [];
        const alts = res.data.alternatives || [];
        setSkills((prev) => [
          ...prev,
          {
            skillName: sug.canonicalName,
            matchRule: 'preferred_current_or_previous',
            weight: 6,
            minYearsExperience: 0,
            synonyms: Array.from(new Set([sug.enteredPhrase, ...syns])),
            groupType: alts.length > 0 ? 'or_alternative' : 'single',
            acceptableAlternatives: alts,
            compositeSkills: [],
            parentTechnology: res.data.parentTechnology,
            newSynonymInput: '',
            newAlternativeInput: '',
          },
        ]);
      });
    }
    setTypoSuggestion(null);
  };

  const keepEnteredPhrase = (entered: string) => {
    const compact = toCompactKey(entered);
    if (!skills.some((s) => toCompactKey(s.skillName) === compact)) {
      setSkills((prev) => [
        ...prev,
        {
          skillName: entered,
          matchRule: 'preferred_current_or_previous',
          weight: 6,
          minYearsExperience: 0,
          synonyms: [],
          groupType: 'single',
          acceptableAlternatives: [],
          compositeSkills: [],
          newSynonymInput: '',
          newAlternativeInput: '',
        },
      ]);
    }
    setTypoSuggestion(null);
  };

  // Inline Input Handlers
  const handleInlineKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addKeywordsFromText(inlineInput);
    } else if (e.key === 'Backspace' && !inlineInput && skills.length > 0) {
      // Backspace on empty input removes last chip
      setSkills(skills.slice(0, -1));
    }
  };

  const handleInlinePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text');
    if (pasted.includes(',') || pasted.includes('\n') || pasted.includes(';')) {
      e.preventDefault();
      addKeywordsFromText(pasted);
    }
  };

  // Star Click: Toggle Mandatory vs Optional
  const toggleMandatory = (idx: number) => {
    const skill = skills[idx];
    const currentlyMandatory = skill.matchRule.startsWith('mandatory');
    const newRule = currentlyMandatory
      ? 'preferred_current_or_previous'
      : 'mandatory_current_or_previous';
    const newWeight = currentlyMandatory ? 6 : 9;

    const updated = [...skills];
    updated[idx] = {
      ...skill,
      matchRule: newRule,
      weight: newWeight,
    };
    setSkills(updated);
  };

  // Chip Removal
  const removeSkillRow = (idx: number) => {
    setSkills(skills.filter((_, i) => i !== idx));
    if (activeConfigIndex === idx) {
      setActiveConfigIndex(null);
    }
  };

  // Advanced Skill Updates (for popover)
  const updateSkill = (idx: number, field: keyof SkillRow, val: any) => {
    const updated = [...skills];
    (updated[idx] as any)[field] = val;
    setSkills(updated);
  };

  const resolveSkillSynonyms = async (idx: number) => {
    const skill = skills[idx];
    if (!skill.skillName.trim()) return;

    try {
      updateSkill(idx, 'resolvingSynonyms', true);
      const res = await agencyApi.resolveSynonyms(reviewId, skill.skillName.trim());
      if (res.data.success && res.data.skillSynonyms) {
        const merged = Array.from(new Set([...skill.synonyms, ...res.data.skillSynonyms])).filter(
          (s) => s.toLowerCase() !== skill.skillName.trim().toLowerCase()
        );
        updateSkill(idx, 'synonyms', merged);
      }
    } catch (e: any) {
      console.warn('Could not resolve synonyms:', e.message);
    } finally {
      updateSkill(idx, 'resolvingSynonyms', false);
    }
  };

  const addSynonymToSkill = (idx: number) => {
    const skill = skills[idx];
    const syn = (skill.newSynonymInput || '').trim();
    if (!syn) return;
    if (!skill.synonyms.some((s) => s.toLowerCase() === syn.toLowerCase())) {
      updateSkill(idx, 'synonyms', [...skill.synonyms, syn]);
    }
    updateSkill(idx, 'newSynonymInput', '');
  };

  const removeSynonymFromSkill = (skillIdx: number, synIdx: number) => {
    const skill = skills[skillIdx];
    updateSkill(
      skillIdx,
      'synonyms',
      skill.synonyms.filter((_, i) => i !== synIdx)
    );
  };

  const addAlternativeToSkill = (idx: number) => {
    const skill = skills[idx];
    const alt = (skill.newAlternativeInput || '').trim();
    if (!alt) return;
    const existing = skill.acceptableAlternatives || [];
    if (!existing.some((a) => a.toLowerCase() === alt.toLowerCase())) {
      updateSkill(idx, 'acceptableAlternatives', [...existing, alt]);
    }
    updateSkill(idx, 'newAlternativeInput', '');
  };

  const removeAlternativeFromSkill = (skillIdx: number, altIdx: number) => {
    const skill = skills[skillIdx];
    const existing = skill.acceptableAlternatives || [];
    updateSkill(
      skillIdx,
      'acceptableAlternatives',
      existing.filter((_, i) => i !== altIdx)
    );
  };

  // Alternate Designations Management
  const addAlternateDesignation = () => {
    const trimmed = newDesignationInput.trim();
    if (!trimmed) return;
    if (!alternateDesignations.some((d) => d.toLowerCase() === trimmed.toLowerCase())) {
      setAlternateDesignations([...alternateDesignations, trimmed]);
    }
    setNewDesignationInput('');
  };

  const removeAlternateDesignation = (idx: number) => {
    setAlternateDesignations(alternateDesignations.filter((_, i) => i !== idx));
  };

  const autoSuggestDesignations = async () => {
    if (!title.trim()) {
      setDesignationFeedback({ type: 'error', message: 'Please enter a job title first.' });
      return;
    }
    setSuggestingDesignations(true);
    setDesignationFeedback(null);
    try {
      const res = await agencyApi.resolveSynonyms(reviewId, undefined, title.trim());
      if (res.data.success && Array.isArray(res.data.designationSynonyms)) {
        const existingLower = new Set([
          title.trim().toLowerCase(),
          ...alternateDesignations.map((d) => d.trim().toLowerCase()),
        ]);
        const newAdditions: string[] = [];
        for (const rawSug of res.data.designationSynonyms) {
          const clean = String(rawSug || '').trim();
          if (!clean) continue;
          const lower = clean.toLowerCase();
          if (!existingLower.has(lower)) {
            existingLower.add(lower);
            newAdditions.push(clean);
          }
        }
        if (newAdditions.length > 0) {
          setAlternateDesignations([...alternateDesignations, ...newAdditions]);
          setDesignationFeedback({
            type: 'success',
            message: `Added ${newAdditions.length} relevant alternate designation${newAdditions.length > 1 ? 's' : ''}.`,
          });
        } else {
          setDesignationFeedback({
            type: 'info',
            message: 'No additional relevant designations found.',
          });
        }
      } else {
        setDesignationFeedback({
          type: 'info',
          message: 'No additional relevant designations found.',
        });
      }
    } catch (e: any) {
      setDesignationFeedback({
        type: 'error',
        message: e?.response?.data?.message || e?.message || 'Failed to suggest alternate designations.',
      });
    } finally {
      setSuggestingDesignations(false);
    }
  };

  // Filter skills for chip container view
  const visibleSkills = skills.filter((sk) => {
    const isMandatory = sk.matchRule.startsWith('mandatory');
    if (activeFilter === 'mandatory' && !isMandatory) return false;
    if (activeFilter === 'optional' && isMandatory) return false;
    if (activeCategoryFilter !== 'all' && (sk.skillCategory || 'functional') !== activeCategoryFilter) {
      return false;
    }

    if (keywordSearch.trim()) {
      const q = keywordSearch.toLowerCase();
      const matchName = sk.skillName.toLowerCase().includes(q);
      const matchSyn = sk.synonyms.some((s) => s.toLowerCase().includes(q));
      return matchName || matchSyn;
    }
    return true;
  });

  // Metrics (Section 2)
  const mandatoryCount = skills.filter((s) => s.matchRule.startsWith('mandatory')).length;
  const optionalCount = skills.filter((s) => !s.matchRule.startsWith('mandatory')).length;
  const totalCount = skills.length;

  if (!ready) return <p role="status" className="p-8">{loadError || 'Checking Talent Search access…'}</p>;

  // Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (requiresRecruiterReview && !recruiterReviewConfirmed) {
      alert(
        'Recruiter Review Confirmation Required: Please review the advisory and check the review confirmation box before activating.'
      );
      return;
    }

    if (!title.trim() || !description.trim()) {
      alert('Job title and job description are required.');
      return;
    }

    if (clientMode !== 'confidential' && !clientId) {
      alert('Please select or add a client.');
      return;
    }

    try {
      setSubmitting(true);
      const isConfidential = clientMode === 'confidential';

      const payload = {
        clientId: isConfidential ? null : clientId,
        clientDisclosureMode: isConfidential ? 'confidential' : 'named',
        isConfidential,
        title: title.trim(),
        domain,
        jobFamily,
        alternateDesignations,
        description: description.trim(),
        minExperienceYears: minExp,
        maxExperienceYears: maxExp,
        isExperienceUnspecified,
        location: location.trim(),
        openToRemote,
        sourceCurrentLocation: sourceCurrentLocation.trim() || undefined,
        preferredRelocationLocation: preferredRelocationLocation.trim() || undefined,
        workMode,
        shiftRequirements: shiftRequirements.trim() || undefined,
        workingDays: workingDays.trim() || undefined,
        interviewRequirements: interviewRequirements.trim() || undefined,
        languageRequirements: languageRequirements
          .split(',')
          .map((l) => l.trim())
          .filter(Boolean),
        isFresherEligible,
        employmentType,
        designationConfidence: designationConfidence || undefined,
        designationDiscrepancy: designationDiscrepancy || undefined,
        conflictWarnings,
        jdDocument: jdDocument || undefined,
        analysisMetadata: {
          version: '2.0',
          status: analysisStatus === 'completed' ? 'completed' : 'pending',
          analyzedAt: analysisStatus === 'completed' ? new Date().toISOString() : undefined,
          providerUsed: analysisProviderUsed || undefined,
          recruiterApproved: Boolean(recruiterReviewConfirmed || !requiresRecruiterReview),
          recruiterModified,
        },
        minSalaryLPA,
        maxSalaryLPA,
        noticePeriodDaysMax: noticePeriodMax,
        diversityPreference,
        targetCompanies,
        targetProjectNames,
        experienceCountMode,
        consultantProfilePreference,
        minTechnicalPercent: minTechnicalPercent === '' ? undefined : Number(minTechnicalPercent),
        minClientFacingPercent: minClientFacingPercent === '' ? undefined : Number(minClientFacingPercent),
        educationRequirements: educationList,
        certificationRequirements: certificationList,
        extractionConfidence: {
          ehriScore: ehriScore ?? 80,
          requiresRecruiterReview,
          criticalWarnings,
          advisory: recruiterAdvisory,
        },
        skills: skills
          .filter((s) => s.skillName.trim() !== '')
          .map((s) => ({
            skillName: s.skillName.trim(),
            matchRule: s.matchRule,
            weight: s.weight || (s.matchRule.startsWith('mandatory') ? 9 : 6),
            minYearsExperience: s.minYearsExperience || 0,
            synonyms: s.synonyms || [],
            groupType: s.groupType || (s.acceptableAlternatives && s.acceptableAlternatives.length > 0 ? 'or_alternative' : 'single'),
            acceptableAlternatives: s.acceptableAlternatives || [],
            compositeSkills: s.compositeSkills || [],
            parentTechnology: s.parentTechnology,
            parentSkill: s.parentSkill,
            section: s.section,
            skillCategory: s.skillCategory || 'general',
            confidence: s.confidence || 'medium',
            needsReview: Boolean(s.needsReview),
            recruiterModified: Boolean(s.recruiterModified),
            extractedPriority: s.extractedPriority,
            recommendedPriority: s.recommendedPriority,
            classificationReason: s.classificationReason,
            recruiterConfirmedPriority: s.recruiterConfirmedPriority,
            allowTechnicalEvidenceToSatisfyMandatory: Boolean(s.allowTechnicalEvidenceToSatisfyMandatory),
            rawSnippet: s.rawSnippet,
          })),
      };

      const res = reviewId
        ? await agencyApi.updateRequirement(reviewId, {skills:payload.skills})
        : await agencyApi.createRequirement(payload);
      if (res.data.success) {
        if (reviewId) {
          try { await agencyApi.runMatch(reviewId); }
          catch { alert('Skills saved. Matching was not completed. Check your entitlement before retrying.'); }
        }
        navigate('/agency/requirements/' + (reviewId || res.data.requirement._id));
      }
    } catch (err: any) {
      alert(`Error creating requirement: ${err.response?.data?.message || err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
      <button
        onClick={() => navigate('/agency')}
        className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 mb-4"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Dashboard
      </button>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="border-b border-slate-100 pb-4 mb-6">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Sparkles className="h-4 w-4" />
            </span>
            <h1 className="text-xl font-bold text-slate-900">Create Client Requirement</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Designation-led JD upload, AI skill intelligence, and project-evidence matching filters.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <GlobalLoadingModal
            isOpen={analyzing || fileUploading}
            title={fileUploading ? 'Extracting Job Description...' : 'Analyzing Job Description...'}
            context="jobs"
          />
          {/* LEFT COLUMN: Core Designation, JD Upload, AI Analysis */}
          <div className="xl:col-span-7 space-y-5">
          {/* ============================================================== */}
          {/* CLIENT NAME & CONFIDENTIAL CLIENT OPTIONS                     */}
          {/* ============================================================== */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Building className="h-3.5 w-3.5 text-indigo-600" />
                Client Name & Confidentiality Options:
              </label>
              {clientMode === 'confidential' && (
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 border border-amber-200">
                  <Shield className="h-3 w-3" /> Confidential Client Active
                </span>
              )}
            </div>

            {/* Segmented Options */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-3">
              <button
                type="button"
                onClick={() => setClientMode('existing')}
                className={`flex items-center justify-center gap-1.5 rounded-lg border p-2 text-xs font-semibold transition ${
                  clientMode === 'existing'
                    ? 'border-indigo-600 bg-indigo-50/60 text-indigo-900 shadow-2xs'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <CheckCircle2 className={`h-3.5 w-3.5 ${clientMode === 'existing' ? 'text-indigo-600' : 'text-slate-400'}`} />
                1. Select Existing Client
              </button>

              <button
                type="button"
                onClick={() => setClientMode('new')}
                className={`flex items-center justify-center gap-1.5 rounded-lg border p-2 text-xs font-semibold transition ${
                  clientMode === 'new'
                    ? 'border-indigo-600 bg-indigo-50/60 text-indigo-900 shadow-2xs'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Plus className={`h-3.5 w-3.5 ${clientMode === 'new' ? 'text-indigo-600' : 'text-slate-400'}`} />
                2. + Add New Client
              </button>

              <button
                type="button"
                onClick={() => setClientMode('confidential')}
                className={`flex items-center justify-center gap-1.5 rounded-lg border p-2 text-xs font-semibold transition ${
                  clientMode === 'confidential'
                    ? 'border-amber-500 bg-amber-50 text-amber-900 shadow-2xs'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Shield className={`h-3.5 w-3.5 ${clientMode === 'confidential' ? 'text-amber-600' : 'text-slate-400'}`} />
                3. Confidential Client — Display My Agency
              </button>
            </div>

            {/* Mode 1: Select Existing Client */}
            {clientMode === 'existing' && (
              <div>
                <select
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  required
                >
                  <option value="">-- Select Client --</option>
                  {clients.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.clientName} ({c.industry || 'General'})
                    </option>
                  ))}
                </select>
                {clientsError && (
                  <div className="mt-1.5 flex items-center justify-between rounded-lg bg-rose-50 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 border border-rose-200">
                    <span>{clientsError}</span>
                    <button type="button" onClick={loadClients} className="underline hover:text-rose-900">
                      Retry
                    </button>
                  </div>
                )}
                {!clientsError && clients.length === 0 && (
                  <p className="text-[11px] text-slate-500 mt-1">
                    No clients created yet. Click "+ Add New Client" above to register your first client.
                  </p>
                )}
              </div>
            )}

            {/* Mode 2: Inline Add New Client Form */}
            {clientMode === 'new' && (
              <div className="rounded-xl border border-indigo-200 bg-white p-3.5 shadow-2xs">
                <p className="text-xs font-bold text-slate-800 mb-2">Register New Client under Your Agency:</p>
                {newClientError && (
                  <div className="mb-2 rounded-lg bg-rose-50 p-2 text-xs font-semibold text-rose-700 border border-rose-200">
                    {newClientError}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-2">
                  <input
                    type="text"
                    value={newClientName}
                    onChange={(e) => setNewClientName(e.target.value)}
                    placeholder="Client / Company Name *"
                    className="rounded-lg border border-slate-300 p-2 text-xs focus:border-indigo-500"
                    required
                  />
                  <input
                    type="text"
                    value={newClientIndustry}
                    onChange={(e) => setNewClientIndustry(e.target.value)}
                    placeholder="Industry (e.g. Fintech, Healthcare, Cloud)"
                    className="rounded-lg border border-slate-300 p-2 text-xs focus:border-indigo-500"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAddNewClient}
                    disabled={savingNewClient || !newClientName.trim()}
                    className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {savingNewClient ? 'Saving...' : 'Save & Select Client'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setClientMode('existing')}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Mode 3: Confidential Client Notice */}
            {clientMode === 'confidential' && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900 flex items-start gap-2.5">
                <Shield className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Confidential Client Mode Active</p>
                  <p className="text-[11px] text-amber-800 mt-0.5">
                    The end-client identity will not be requested or disclosed. On candidate job search cards, job detail pages, and application pipelines, candidates will only see your registered agency name as the hiring organization.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* ============================================================== */}
          {/* SECTION 1: PRIMARY JOB DESIGNATION (RECRUITER-OWNED)           */}
          {/* ============================================================== */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="primary-job-designation" className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                1. Primary Job Designation <span className="text-rose-600">*</span>
              </label>
              <span className="text-[11px] font-medium text-slate-500">
                Manually entered • Never auto-overwritten by AI
              </span>
            </div>
            <input
              id="primary-job-designation"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setRecruiterModified(true);
              }}
              placeholder="e.g. Customer Service Executive"
              className="w-full rounded-xl border border-slate-300 p-2.5 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              required
            />
          </div>

          {/* ============================================================== */}
          {/* SECTION 2: UPLOAD JOB DESCRIPTION (PDF / DOC / DOCX)           */}
          {/* ============================================================== */}
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-indigo-600" />
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-900">
                  2. Upload Job Description
                </span>
              </div>
              <div className="flex items-center rounded-lg bg-white border border-slate-200 p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setIngestMode('upload')}
                  className={`px-3 py-1 rounded-md transition ${
                    ingestMode === 'upload' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Upload File (.pdf / .doc / .docx)
                </button>
                <button
                  type="button"
                  onClick={() => setIngestMode('paste')}
                  className={`px-3 py-1 rounded-md transition ${
                    ingestMode === 'paste' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Paste Raw Text
                </button>
              </div>
            </div>

            {ingestMode === 'upload' && (
              <div className="space-y-2">
                <label
                  htmlFor="jd-file-upload"
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={async (e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) await validateAndUploadFile(file);
                  }}
                  className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed bg-white p-6 cursor-pointer transition ${
                    isDragging
                      ? 'border-indigo-500 bg-indigo-50/70'
                      : 'border-indigo-200 hover:border-indigo-400 hover:bg-indigo-50/50'
                  }`}
                >
                  <UploadCloud className="h-8 w-8 text-indigo-500 mb-2" />
                  <p className="text-xs font-bold text-slate-700">
                    {fileUploading
                      ? `Uploading & reading document (${uploadProgress}%)...`
                      : 'Click to browse or drag & drop Job Description file'}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Supports PDF, DOC, DOCX (up to 10 MB)
                  </p>
                  <input
                    id="jd-file-upload"
                    type="file"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleFileChange}
                    disabled={fileUploading}
                    className="hidden"
                  />
                </label>

                {fileUploading && (
                  <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-indigo-600 h-1.5 transition-all duration-200"
                      style={{ width: `${Math.max(uploadProgress, 5)}%` }}
                    />
                  </div>
                )}

                {uploadError && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800 flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{uploadError}</span>
                  </div>
                )}

                {uploadedFileName && !fileUploading && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs">
                    <div className="flex items-center gap-2 text-emerald-900 font-semibold">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      <span>{uploadedFileName}</span>
                      {(selectedFile?.size || jdDocument?.fileSize) && (
                        <span className="text-[11px] font-normal text-emerald-700">
                          ({formatFileSize(selectedFile?.size || jdDocument?.fileSize)})
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor="jd-file-upload"
                        className="cursor-pointer rounded-md border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-50"
                      >
                        Replace
                      </label>
                      <button
                        type="button"
                        onClick={handleRemoveUploadedFile}
                        className="rounded-md border border-rose-200 bg-white px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-50"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Extracted / Editable JD Text */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {ingestMode === 'upload' ? 'Extracted JD Text (Editable):' : 'Paste Raw JD Text:'}
              </label>
              <textarea
                rows={5}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setRecruiterModified(true);
                }}
                placeholder="Upload a PDF/DOC/DOCX above or paste JD text here..."
                className="w-full rounded-xl border border-slate-300 p-3 text-xs bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-mono"
                required
              />
            </div>
          </div>

          {/* ============================================================== */}
          {/* SECTION 3: AI ANALYSIS ACTION & LIVE STATUS                    */}
          {/* ============================================================== */}
          <div className="rounded-xl border border-indigo-200 bg-white p-4 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  3. AI Analysis
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {reviewId
                    ? 'Review AI-extracted priorities, recommendations, and evidence alongside your manual rules.'
                    : isAuthorizedAdminTester
                      ? 'Super Admin authorized review mode — click Analyse Job Description to inspect extraction output.'
                      : 'Available after activation with a Talent Search package. Manual skill and designation configuration below is free.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleAnalyzeJD}
                disabled={(!reviewId && !isAuthorizedAdminTester) || analyzing || fileUploading || !title.trim() || (!jdDocument && !description.trim())}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                {analyzing ? 'Analysing Job Description...' : 'Analyse Job Description'}
              </button>
            </div>

            {analyzing && analysisStage && (
              <div className="rounded-lg border border-indigo-100 bg-indigo-50/70 px-3 py-2 text-xs font-semibold text-indigo-800 flex items-center gap-2">
                <RefreshCw className="h-3.5 w-3.5 animate-spin text-indigo-600" />
                <span>{analysisStage}</span>
              </div>
            )}

            {analysisStatus === 'completed' && !analyzing && (
              analysisProviderUsed === 'ai_provider' ? (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs font-semibold text-emerald-800 flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    AI Semantic Analysis completed. Review extracted designations, skills, and priorities below.
                  </span>
                </div>
              ) : (
                <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                    AI engine temporarily unavailable — showing incomplete deterministic preview (Review Required).
                  </span>
                  <button
                    type="button"
                    onClick={handleAnalyzeJD}
                    className="shrink-0 rounded-lg bg-amber-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-amber-700"
                  >
                    Retry AI Analysis
                  </button>
                </div>
              )
            )}

            {analysisStatus === 'failed' && analysisError && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-800 flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 font-semibold">
                  <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
                  {analysisError}
                </span>
                <button
                  type="button"
                  onClick={handleAnalyzeJD}
                  className="shrink-0 rounded-lg bg-rose-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-rose-700"
                >
                  Retry Analysis
                </button>
              </div>
            )}
          </div>

          {/* ============================================================== */}
          {/* SECTION 4: EXTRACTED DESIGNATIONS & CONFIDENCE                 */}
          {/* ============================================================== */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  4. Extracted Designations
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Primary designation: <span className="font-bold text-slate-800">{title || 'Not entered yet'}</span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                {designationConfidence && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-[11px] font-bold border ${
                      designationConfidence === 'high'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : designationConfidence === 'medium'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-rose-50 text-rose-800 border-rose-200'
                    }`}
                  >
                    Designation Confidence: {designationConfidence.toUpperCase()}
                  </span>
                )}
                <button
                  type="button"
                  onClick={reviewId ? autoSuggestDesignations : undefined} hidden={!reviewId}
                  disabled={!title.trim() || suggestingDesignations}
                  className="flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-700 disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`h-3 w-3 ${suggestingDesignations ? 'animate-spin' : ''}`} />{' '}
                  {suggestingDesignations ? 'Suggesting...' : 'Auto-Suggest Alternate Designations'}
                </button>
              </div>
            </div>

            {designationFeedback && (
              <div
                className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                  designationFeedback.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : designationFeedback.type === 'error'
                    ? 'border-rose-200 bg-rose-50 text-rose-800'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                {designationFeedback.message}
              </div>
            )}

            {designationDiscrepancy?.detected && designationDiscrepancy.message && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{designationDiscrepancy.message}</span>
              </div>
            )}

            {/* Alternate Designations Badges */}
            <div className="mt-3 pt-3 border-t border-slate-100">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                AI Detected & Recruiter Alternate Designations (Candidates with these roles will also match):
              </label>
              <div className="flex flex-wrap items-center gap-1.5 mb-2">
                {alternateDesignations.map((designation, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 border border-indigo-200"
                  >
                    <Tag className="h-3 w-3 opacity-70" />
                    {designation}
                    <button
                      type="button"
                      onClick={() => removeAlternateDesignation(idx)}
                      className="ml-1 hover:text-rose-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                {alternateDesignations.length === 0 && (
                  <span className="text-xs text-slate-400 italic">No alternate designations added yet.</span>
                )}
              </div>
              <div className="flex items-center gap-2 max-w-md">
                <input
                  type="text"
                  value={newDesignationInput}
                  onChange={(e) => setNewDesignationInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addAlternateDesignation();
                    }
                  }}
                  placeholder="Add alternate designation (e.g. AWS Cloud Migration Engineer)..."
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={addAlternateDesignation}
                  className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                >
                  + Add
                </button>
              </div>
            </div>
          </div>
          </div>

          {/* RIGHT COLUMN: Job Parameters, Target Companies, Project Name & Education */}
          <div className="xl:col-span-5 xl:row-span-2 space-y-5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5">
            <div className="border-b border-slate-200/80 pb-2">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                Job Parameters &amp; Targeting Filters
              </h2>
              <p className="text-[11px] text-slate-500">
                Auto-filled from JD where present; customize notice period, diversity, target companies, projects &amp; education.
              </p>
            </div>

          {/* ============================================================== */}
          {/* EXPERIENCE, LOCATION & SALARY                                  */}
          {/* ============================================================== */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-700">Min Exp (Yrs):</label>
                <label className="text-[10px] text-slate-500 flex items-center gap-1">
                  <input
                    type="checkbox"
                    checked={isExperienceUnspecified}
                    onChange={(e) => {
                      setIsExperienceUnspecified(e.target.checked);
                      if (e.target.checked) {
                        setMinExp(null);
                        setMaxExp(null);
                      }
                    }}
                    className="h-3 w-3"
                  />
                  Unspecified in JD
                </label>
              </div>
              <input
                type="number"
                min={0}
                disabled={isExperienceUnspecified}
                value={minExp === null ? '' : minExp}
                onChange={(e) => setMinExp(e.target.value === '' ? null : parseInt(e.target.value))}
                placeholder={isExperienceUnspecified ? 'Unspecified' : 'e.g. 5 (Leave blank if not in JD)'}
                className="w-full rounded-xl border border-slate-300 p-2 text-sm disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Max Exp (Yrs):</label>
              <input
                type="number"
                min={0}
                disabled={isExperienceUnspecified}
                value={maxExp === null ? '' : maxExp}
                onChange={(e) => setMaxExp(e.target.value === '' ? null : parseInt(e.target.value))}
                placeholder={isExperienceUnspecified ? 'Unspecified' : 'e.g. 8 (Leave blank if not in JD)'}
                className="w-full rounded-xl border border-slate-300 p-2 text-sm disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Location (Search or Select):</label>
              <LocationCombobox
                value={location}
                onChange={(val) => {
                  setLocation(val);
                  if (val.toLowerCase() === 'remote') setOpenToRemote(true);
                }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-3 space-y-2.5">
            <div>
              <span className="block text-xs font-bold text-slate-800">
                Candidate Location &amp; Relocation Filter (Optional)
              </span>
              <span className="text-[11px] text-slate-500">
                e.g. Source candidates currently in Coimbatore who prefer relocating to Bengaluru.
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Candidate Current Location:
                </label>
                <LocationCombobox
                  value={sourceCurrentLocation}
                  onChange={setSourceCurrentLocation}
                  placeholder="Any (e.g. Coimbatore)"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Preferred Relocation Location:
                </label>
                <LocationCombobox
                  value={preferredRelocationLocation}
                  onChange={setPreferredRelocationLocation}
                  placeholder="Any (e.g. Bengaluru)"
                />
              </div>
            </div>
          </div>

          {experienceConflict?.detected && (
            <div className="rounded-xl border border-amber-300 bg-amber-50/90 p-3 text-xs text-amber-900 flex items-start gap-2 shadow-xs">
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-amber-800">Experience Conflict Detected in JD:</div>
                <div className="mt-0.5">{experienceConflict.conflictMessage}</div>
                {Array.isArray(experienceConflict.statements) && experienceConflict.statements.length > 0 && (
                  <div className="mt-1.5 text-[11px] text-amber-800">
                    <span className="font-semibold">Stated Experience in Source JD:</span>
                    <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-[10px] font-mono">
                      {experienceConflict.statements.map((stmt: string, sIdx: number) => (
                        <li key={sIdx}>{stmt}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Min Salary (LPA):</label>
              <input
                type="number"
                min={0}
                step="any"
                value={minSalaryLPA === null ? '' : minSalaryLPA}
                onChange={(e) => setMinSalaryLPA(e.target.value === '' ? null : parseFloat(e.target.value))}
                placeholder="Optional"
                className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Max Salary (LPA):</label>
              <input
                type="number"
                min={0}
                step="any"
                value={maxSalaryLPA === null ? '' : maxSalaryLPA}
                onChange={(e) => setMaxSalaryLPA(e.target.value === '' ? null : parseFloat(e.target.value))}
                placeholder="Optional"
                className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Notice Period:</label>
              <select
                value={noticePeriodMax === null ? '' : String(noticePeriodMax)}
                onChange={(e) => setNoticePeriodMax(e.target.value === '' ? null : parseInt(e.target.value, 10))}
                className="w-full rounded-xl border border-slate-300 p-2 text-sm bg-white"
              >
                <option value="">Any / Unspecified in JD</option>
                <option value="0">Immediate Joiner (0 Days)</option>
                <option value="15">15 Days or less</option>
                <option value="30">30 Days or less</option>
                <option value="45">45 Days or less</option>
                <option value="60">60 Days or less</option>
                <option value="90">90 Days or less</option>
              </select>
            </div>
          </div>

          {/* Extended Job Details (Work Mode, Shift, Working Days, Languages, Employment Type, Fresher Eligibility) */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Additional Job Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Work Mode:</label>
                <select
                  value={workMode}
                  onChange={(e) => {
                    const val = e.target.value as 'onsite' | 'remote' | 'hybrid' | 'unspecified';
                    setWorkMode(val);
                    setOpenToRemote(val === 'remote' || val === 'hybrid');
                  }}
                  className="w-full rounded-xl border border-slate-300 p-2 text-xs bg-white"
                >
                  <option value="unspecified">Unspecified in JD</option>
                  <option value="onsite">Work From Office (On-site)</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="remote">Remote / Work From Home</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Employment Type:</label>
                <select
                  value={employmentType}
                  onChange={(e) => setEmploymentType(e.target.value as 'full_time' | 'contract' | 'any')}
                  className="w-full rounded-xl border border-slate-300 p-2 text-xs bg-white"
                >
                  <option value="full_time">Full-Time</option>
                  <option value="contract">Contract</option>
                  <option value="any">Any</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Languages:</label>
                <input
                  type="text"
                  value={languageRequirements}
                  onChange={(e) => setLanguageRequirements(e.target.value)}
                  placeholder="e.g. Hindi, English"
                  className="w-full rounded-xl border border-slate-300 p-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Shift Requirements:</label>
                <input
                  type="text"
                  value={shiftRequirements}
                  onChange={(e) => setShiftRequirements(e.target.value)}
                  placeholder="e.g. Day / Rotational"
                  className="w-full rounded-xl border border-slate-300 p-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Working Days:</label>
                <input
                  type="text"
                  value={workingDays}
                  onChange={(e) => setWorkingDays(e.target.value)}
                  placeholder="e.g. 6 days working"
                  className="w-full rounded-xl border border-slate-300 p-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Interview Requirements:</label>
                <input
                  type="text"
                  value={interviewRequirements}
                  onChange={(e) => setInterviewRequirements(e.target.value)}
                  placeholder="e.g. Minimum 1 face-to-face interview"
                  className="w-full rounded-xl border border-slate-300 p-2 text-xs"
                />
              </div>
              <div className="flex items-end pb-1.5">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFresherEligible}
                    onChange={(e) => setIsFresherEligible(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                  />
                  Fresher Eligible
                </label>
              </div>
            </div>

            {/* Diversity Hiring Preference */}
            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="block text-xs font-bold text-slate-700">Diversity Hiring Preference:</span>
                <span className="text-[11px] text-slate-500">Choose Open to All or prioritize Women / Diversity candidates.</span>
              </div>
              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setDiversityPreference('open')}
                  className={`rounded-lg px-3.5 py-1.5 transition cursor-pointer ${
                    diversityPreference === 'open'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Open to All
                </button>
                <button
                  type="button"
                  onClick={() => setDiversityPreference('women')}
                  className={`rounded-lg px-3.5 py-1.5 transition cursor-pointer ${
                    diversityPreference === 'women'
                      ? 'bg-pink-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Women / Diversity Only
                </button>
              </div>
            </div>
          </div>

          {/* ============================================================== */}
          {/* TARGET COMPANIES & PROJECT NAME SEARCH FILTERS                 */}
          {/* ============================================================== */}
          <div className="space-y-4">
            {/* Target Companies */}
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-2.5">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Target Companies (Optional)
                </h4>
                <p className="text-[11px] text-slate-500">
                  When added, AI matching selects candidates from these target companies only.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {targetCompanies.map((comp, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-800 border border-indigo-200"
                  >
                    {comp}
                    <button
                      type="button"
                      onClick={() => setTargetCompanies(targetCompanies.filter((_, i) => i !== idx))}
                      className="hover:text-rose-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                {targetCompanies.length === 0 && (
                  <span className="text-[11px] text-slate-400 italic">Any company (no restriction)</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newTargetCompany}
                  onChange={(e) => setNewTargetCompany(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const val = newTargetCompany.trim();
                      if (val && !targetCompanies.some((c) => c.toLowerCase() === val.toLowerCase())) {
                        setTargetCompanies([...targetCompanies, val]);
                      }
                      setNewTargetCompany('');
                    }
                  }}
                  placeholder="e.g. Infosys, TCS, Wipro..."
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    const val = newTargetCompany.trim();
                    if (val && !targetCompanies.some((c) => c.toLowerCase() === val.toLowerCase())) {
                      setTargetCompanies([...targetCompanies, val]);
                    }
                    setNewTargetCompany('');
                  }}
                  className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                >
                  + Add
                </button>
              </div>
            </div>

            {/* Project Name Search */}
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-2.5">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Target Project Name (Optional)
                </h4>
                <p className="text-[11px] text-slate-500">
                  AI searches candidate project histories for these project names and shows matching profiles.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {targetProjectNames.map((proj, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 border border-emerald-200"
                  >
                    {proj}
                    <button
                      type="button"
                      onClick={() => setTargetProjectNames(targetProjectNames.filter((_, i) => i !== idx))}
                      className="hover:text-rose-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                {targetProjectNames.length === 0 && (
                  <span className="text-[11px] text-slate-400 italic">No specific project filter</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newTargetProjectName}
                  onChange={(e) => setNewTargetProjectName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const val = newTargetProjectName.trim();
                      if (val && !targetProjectNames.some((p) => p.toLowerCase() === val.toLowerCase())) {
                        setTargetProjectNames([...targetProjectNames, val]);
                      }
                      setNewTargetProjectName('');
                    }
                  }}
                  placeholder="e.g. Saviynt Migration, SAP S/4HANA..."
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    const val = newTargetProjectName.trim();
                    if (val && !targetProjectNames.some((p) => p.toLowerCase() === val.toLowerCase())) {
                      setTargetProjectNames([...targetProjectNames, val]);
                    }
                    setNewTargetProjectName('');
                  }}
                  className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                >
                  + Add
                </button>
              </div>
            </div>

            {/* Career-Track Experience & Consultant Split Filter */}
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Career-Track & Consultant Profile Filter
                </h4>
                <p className="text-[11px] text-slate-500">
                  Control how career switches and Techno-Functional vs Technical Consultants are scored.
                </p>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Multi-Track Experience Counting
                </label>
                <select
                  value={experienceCountMode}
                  onChange={(e) => setExperienceCountMode(e.target.value as any)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
                >
                  <option value="include_related_consultant">Separate Non-Related Tracks (Combine Related Consultant Domain)</option>
                  <option value="current_track_only">Strict Current-Track Experience Only</option>
                  <option value="total_experience">Count All Career Years Combined</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Consultant Orientation Preference
                </label>
                <select
                  value={consultantProfilePreference}
                  onChange={(e) => setConsultantProfilePreference(e.target.value as any)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
                >
                  <option value="any">Any Profile</option>
                  <option value="technical_consultant">Technical Consultant (≥70% Technical)</option>
                  <option value="techno_functional_consultant">Techno-Functional Consultant (35–69% Tech & Client-Facing)</option>
                  <option value="functional_consultant">Functional / Client-Facing Consultant (≥65% Client-Facing)</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Min Technical %</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={minTechnicalPercent}
                    onChange={(e) => setMinTechnicalPercent(e.target.value)}
                    placeholder="e.g. 60"
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Min Client-Facing %</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={minClientFacingPercent}
                    onChange={(e) => setMinClientFacingPercent(e.target.value)}
                    placeholder="e.g. 30"
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ============================================================== */}
          {/* NAUKRI-STYLE EDUCATION SECTION & CERTIFICATIONS                */}
          {/* ============================================================== */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
            <div>
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Education Qualifications
              </h3>
              <p className="text-[11px] text-slate-500">
                Select standard qualifications or add custom degrees/specializations. Click a badge to toggle Mandatory vs Preferred.
              </p>
            </div>

            {/* Quick-Select Preset Degrees */}
            <div className="flex flex-wrap gap-1.5">
              {[
                'Any Graduate',
                'B.Tech / B.E.',
                'B.Sc',
                'B.Com',
                'BBA',
                'BCA',
                'M.Tech / M.E.',
                'MBA / PGDM',
                'MCA',
                'M.Sc',
                'Diploma',
                '12th Pass',
              ].map((deg) => {
                const exists = educationList.some(
                  (e) => (e.degreeLevel || '').toLowerCase() === deg.toLowerCase()
                );
                return (
                  <button
                    key={deg}
                    type="button"
                    onClick={() => {
                      if (exists) {
                        setEducationList(
                          educationList.filter(
                            (e) => (e.degreeLevel || '').toLowerCase() !== deg.toLowerCase()
                          )
                        );
                      } else {
                        setEducationList([
                          ...educationList,
                          { degreeLevel: deg, fieldOfStudy: '', isMandatory: false },
                        ]);
                      }
                      setRecruiterModified(true);
                    }}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold border transition cursor-pointer ${
                      exists
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {exists ? '✓ ' : '+ '}
                    {deg}
                  </button>
                );
              })}
            </div>

            {/* Custom Education Add */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                type="text"
                value={customEducationInput}
                onChange={(e) => setCustomEducationInput(e.target.value)}
                placeholder="Custom degree (e.g. CA)"
                className="sm:col-span-5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
              <input
                type="text"
                value={customEducationField}
                onChange={(e) => setCustomEducationField(e.target.value)}
                placeholder="Specialization (e.g. CS)"
                className="sm:col-span-5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  const deg = customEducationInput.trim();
                  if (!deg) return;
                  setEducationList([
                    ...educationList,
                    { degreeLevel: deg, fieldOfStudy: customEducationField.trim(), isMandatory: false },
                  ]);
                  setCustomEducationInput('');
                  setCustomEducationField('');
                  setRecruiterModified(true);
                }}
                className="sm:col-span-2 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
              >
                + Add
              </button>
            </div>

            {educationList.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {educationList.map((edu, i) => (
                  <div
                    key={i}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50/70 px-2.5 py-1 text-xs text-indigo-950"
                  >
                    <span className="font-semibold">
                      {edu.degreeLevel}
                      {edu.fieldOfStudy ? ` (${edu.fieldOfStudy})` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = [...educationList];
                        updated[i] = { ...edu, isMandatory: !edu.isMandatory };
                        setEducationList(updated);
                      }}
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold cursor-pointer ${
                        edu.isMandatory
                          ? 'bg-amber-500 text-white'
                          : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      {edu.isMandatory ? 'Mandatory' : 'Preferred'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEducationList(educationList.filter((_, idx) => idx !== i))}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {certificationList.length > 0 && (
              <div className="rounded-lg bg-slate-50 p-2.5 border border-slate-200 text-xs">
                <span className="font-bold text-slate-700">Certifications Detected:</span>
                <ul className="list-disc pl-4 mt-1 text-[11px] text-slate-600">
                  {certificationList.map((cert, i) => (
                    <li key={i}>
                      {cert.certificationName}{' '}
                      <span className="font-semibold text-emerald-600">
                        ({cert.verificationTier || 'Preferred'})
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          </div>

          {/* LEFT COLUMN (CONT.): Keywords / Skills, Recruiter Review & Activation */}
          <div className="xl:col-span-7 space-y-5">

          {/* ============================================================== */}
          {/* SINGLE KEYWORD INPUT CHIP EDITOR (NAUKRI-INSPIRED UX)          */}
          {/* ============================================================== */}
          <div className="rounded-2xl border-2 border-indigo-200 bg-white p-6 shadow-sm space-y-4">
            {/* Header, Counts & Filter Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-600 text-white text-xs font-bold">
                    ★
                  </span>
                  <h3 className="text-base font-bold text-slate-900">
                    5. Competency Hierarchy &amp; Priority Review
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Configure competency priorities, project-evidence rules, experience minimums, and expandable child skills in one view.
                </p>
              </div>

              {/* Filters & Summary Counters */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setActiveFilter('all')}
                    className={`px-2.5 py-1 rounded-md transition ${
                      activeFilter === 'all'
                        ? 'bg-white text-slate-900 shadow-2xs font-bold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    All ({totalCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveFilter('mandatory')}
                    className={`px-2.5 py-1 rounded-md transition flex items-center gap-1 ${
                      activeFilter === 'mandatory'
                        ? 'bg-amber-500 text-white shadow-2xs font-bold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Star className="h-3 w-3 fill-current" />
                    Mandatory ({mandatoryCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveFilter('optional')}
                    className={`px-2.5 py-1 rounded-md transition ${
                      activeFilter === 'optional'
                        ? 'bg-slate-700 text-white shadow-2xs font-bold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Optional ({optionalCount})
                  </button>
                </div>

                {/* Search In Chips */}
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={keywordSearch}
                    onChange={(e) => setKeywordSearch(e.target.value)}
                    placeholder="Search in list..."
                    className="w-32 sm:w-40 rounded-lg border border-slate-200 pl-8 pr-2 py-1 text-xs bg-slate-50 focus:bg-white focus:border-indigo-500"
                  />
                  {keywordSearch && (
                    <button
                      type="button"
                      onClick={() => setKeywordSearch('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* 6-CATEGORY SKILL FILTER PILLS */}
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              {[
                { id: 'all', label: 'All Categories' },
                { id: 'technical', label: 'Technical' },
                { id: 'functional', label: 'Functional / Domain' },
                { id: 'communication', label: 'Communication' },
                { id: 'tools_technologies', label: 'Tools & Tech' },
                { id: 'process_specific', label: 'Process-Specific' },
                { id: 'certification', label: 'Certifications' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategoryFilter(cat.id)}
                  className={`rounded-full px-2.5 py-0.5 font-semibold border transition ${
                    activeCategoryFilter === cat.id
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* TYPO SUGGESTION PROMPT ("Did you mean X?") */}
            {typoSuggestion && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 text-xs text-amber-900 gap-2 shadow-2xs">
                <div className="flex items-center gap-2">
                  <HelpCircle className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>
                    Did you mean <strong>{typoSuggestion.canonicalName}</strong> for entered <em>"{typoSuggestion.enteredPhrase}"</em>?
                  </span>
                  <span className="text-[10px] bg-amber-200 text-amber-800 px-1.5 py-0.5 rounded font-mono font-semibold">
                    {Math.round(typoSuggestion.confidence * 100)}% match
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => acceptTypoSuggestion(typoSuggestion)}
                    className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1 rounded-lg text-xs font-semibold shadow-2xs transition"
                  >
                    Accept "{typoSuggestion.canonicalName}"
                  </button>
                  <button
                    type="button"
                    onClick={() => keepEnteredPhrase(typoSuggestion.enteredPhrase)}
                    className="text-slate-600 hover:text-slate-900 px-2.5 py-1 text-xs font-medium"
                  >
                    Keep as entered
                  </button>
                  <button
                    type="button"
                    onClick={() => setTypoSuggestion(null)}
                    className="text-slate-400 hover:text-slate-600 p-1"
                    title="Dismiss"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Consolidated Competency Management Component (Add Input + Mutually Exclusive Counts + Hierarchical Table) */}
            <div className="space-y-3">
              {/* Compact Add / Bulk-Paste Competency Bar */}
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 shadow-2xs focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
                <Plus className="h-4 w-4 text-slate-400 shrink-0" />
                <input
                  ref={inlineInputRef}
                  type="text"
                  value={inlineInput}
                  onChange={(e) => setInlineInput(e.target.value)}
                  onKeyDown={handleInlineKeyDown}
                  onPaste={handleInlinePaste}
                  placeholder="Add custom competency or paste comma-separated skills and press Enter..."
                  className="flex-1 min-w-[220px] border-none outline-none text-xs text-slate-800 placeholder-slate-400 bg-transparent py-0.5"
                />
                <div className="flex items-center gap-2 text-[11px] shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const allMandatory = skills.every((s) => s.matchRule.startsWith('mandatory'));
                      const targetRule = allMandatory ? 'preferred_current_or_previous' : 'mandatory_current_or_previous';
                      const targetWeight = allMandatory ? 6 : 9;
                      setSkills(skills.map((s) => ({ ...s, matchRule: targetRule, weight: targetWeight })));
                    }}
                    disabled={skills.length === 0}
                    className="font-semibold text-indigo-600 hover:text-indigo-800 disabled:opacity-40 cursor-pointer"
                  >
                    {skills.every((s) => s.matchRule.startsWith('mandatory')) ? 'Make All Optional' : 'Mark All Mandatory'}
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    type="button"
                    onClick={() => setSkills([])}
                    disabled={skills.length === 0}
                    className="font-semibold text-rose-600 hover:text-rose-800 disabled:opacity-40 cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              {skills.length > 0 && (() => {
                const getEffectiveTier = (s: SkillRow): 'mandatory' | 'required' | 'preferred' | 'supporting' => {
                  if (s.recruiterConfirmedPriority) return s.recruiterConfirmedPriority;
                  if (s.matchRule.startsWith('mandatory')) return 'mandatory';
                  const p = s.recommendedPriority || s.extractedPriority;
                  if (p === 'recommended_mandatory' || p === 'required' || p === 'needs_confirmation') return 'required';
                  if (p === 'supporting') return 'supporting';
                  if (p === 'preferred') return 'preferred';
                  // Safe fallback for legacy/manual skills lacking priority metadata
                  if (s.matchRule === 'additional_general') return 'supporting';
                  return (s.weight || 0) >= 7 ? 'required' : 'preferred';
                };

                const skillNamesLower = new Set(skills.map((s) => s.skillName.toLowerCase()));
                const isChildSkill = (s: SkillRow) =>
                  Boolean(s.parentSkill && skillNamesLower.has(s.parentSkill.toLowerCase()) && s.parentSkill.toLowerCase() !== s.skillName.toLowerCase() && !s.matchRule.startsWith('mandatory'));

                const competencyGroups = visibleSkills.filter((s) => !isChildSkill(s));
                const totalGroupsCount = skills.filter((s) => !isChildSkill(s)).length;
                const totalChildrenCount = skills.filter((s) => isChildSkill(s)).length;
                const pendingAiRecsCount = skills.filter((s) => s.recommendedPriority === 'recommended_mandatory' && !s.matchRule.startsWith('mandatory') && !s.recruiterModified).length;

                // Mutually exclusive distribution summing strictly to skills.length
                const exclMandatory = skills.filter((s) => getEffectiveTier(s) === 'mandatory').length;
                const exclRequired = skills.filter((s) => getEffectiveTier(s) === 'required').length;
                const exclPreferred = skills.filter((s) => getEffectiveTier(s) === 'preferred').length;
                const exclSupporting = skills.filter((s) => getEffectiveTier(s) === 'supporting').length;

                const updateTierAt = (targetIdx: number, nextTier: 'mandatory' | 'required' | 'preferred' | 'supporting') => {
                  setSkills((prev) =>
                    prev.map((item, i) =>
                      i === targetIdx
                        ? {
                            ...item,
                            matchRule:
                              nextTier === 'mandatory'
                                ? item.matchRule === 'mandatory_current_project'
                                  ? 'mandatory_current_project'
                                  : 'mandatory_current_or_previous'
                                : nextTier === 'supporting' && item.matchRule === 'additional_general'
                                  ? 'additional_general'
                                  : 'preferred_current_or_previous',
                            weight: nextTier === 'mandatory' ? 9 : nextTier === 'required' ? 7 : nextTier === 'preferred' ? 5 : 3,
                            recruiterConfirmedPriority: nextTier,
                            recruiterModified: true,
                            needsReview: false,
                          }
                        : item
                    )
                  );
                };

                return (
                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">Competency Groups &amp; Priority Distribution</h4>
                        <p className="text-[11px] text-slate-500">
                          Total {skills.length} extracted competencies ({totalGroupsCount} groups · {totalChildrenCount} child skills). Expand a group to view child skills and evidence.
                        </p>
                      </div>
                      {pendingAiRecsCount > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setSkills((prev) =>
                              prev.map((s) =>
                                s.recommendedPriority === 'recommended_mandatory' && !s.matchRule.startsWith('mandatory')
                                  ? {
                                      ...s,
                                      matchRule: 'mandatory_current_or_previous',
                                      weight: Math.max(s.weight || 8, 9),
                                      recruiterConfirmedPriority: 'mandatory',
                                      recruiterModified: true,
                                      needsReview: false,
                                    }
                                  : s
                              )
                            )
                          }
                          className="rounded-lg bg-amber-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-amber-700 transition cursor-pointer"
                        >
                          Confirm {pendingAiRecsCount} Recommended Mandatory
                        </button>
                      )}
                    </div>

                    {/* Workflow Counters + Mutually Exclusive Priority Distribution */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                      <div className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5">
                        <p className="text-sm font-extrabold text-slate-900">{totalGroupsCount}</p>
                        <p className="text-[10px] font-semibold text-slate-600">Competency Groups</p>
                      </div>
                      <div className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5">
                        <p className="text-sm font-extrabold text-slate-700">{totalChildrenCount}</p>
                        <p className="text-[10px] font-semibold text-slate-600">Extracted Child Skills</p>
                      </div>
                      <div className="rounded-lg border border-orange-200 bg-orange-50/70 px-2 py-1.5">
                        <p className="text-sm font-extrabold text-orange-700">{pendingAiRecsCount}</p>
                        <p className="text-[10px] font-semibold text-orange-900">Pending AI Recs</p>
                      </div>
                      <div className="rounded-lg border border-amber-200 bg-amber-50/70 px-2 py-1.5">
                        <p className="text-sm font-extrabold text-amber-700">{exclMandatory}</p>
                        <p className="text-[10px] font-semibold text-amber-900">Confirmed Mandatory</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-[11px]">
                      <div className="flex flex-wrap items-center gap-3 font-semibold">
                        <span className="inline-flex items-center gap-1.5 text-amber-800"><span className="h-2.5 w-2.5 rounded-full bg-amber-600" />Mandatory: {exclMandatory}</span>
                        <span className="inline-flex items-center gap-1.5 text-indigo-800"><span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />Required: {exclRequired}</span>
                        <span className="inline-flex items-center gap-1.5 text-emerald-800"><span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />Preferred: {exclPreferred}</span>
                        <span className="inline-flex items-center gap-1.5 text-slate-700"><span className="h-2.5 w-2.5 rounded-full bg-slate-400" />Supporting: {exclSupporting}</span>
                      </div>
                      <span className="text-[10px] font-semibold text-slate-500">
                        Exclusive total: {exclMandatory + exclRequired + exclPreferred + exclSupporting} / {skills.length}
                      </span>
                    </div>

                    {/* Consolidated Competency Hierarchy Table */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                            <th className="py-2 pr-3">Competency</th>
                            <th className="py-2 pr-3 w-40">Priority</th>
                            <th className="py-2 pr-3 w-44">Project Requirement</th>
                            <th className="py-2 pr-3 w-24">Exp (Yrs)</th>
                            <th className="py-2 text-right w-28">Details</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {competencyGroups.map((s) => {
                            const realIdx = skills.findIndex((item) => item === s);
                            const effectiveTier = getEffectiveTier(s);
                            const isExpanded = expandedPriorityIdx === realIdx;
                            const isRecMand = s.recommendedPriority === 'recommended_mandatory' && !s.matchRule.startsWith('mandatory');
                            const childRows = visibleSkills
                              .map((c) => ({ row: c, idx: skills.findIndex((item) => item === c) }))
                              .filter(({ row }) => isChildSkill(row) && row.parentSkill?.toLowerCase() === s.skillName.toLowerCase());

                            return (
                              <React.Fragment key={`grp-${realIdx}`}>
                                <tr className="hover:bg-slate-50/70">
                                  <td className="py-2.5 pr-3">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="font-semibold text-slate-900">{s.skillName}</span>
                                      {isRecMand && (
                                        <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-orange-800">
                                          Rec. Mandatory
                                        </span>
                                      )}
                                      {childRows.length > 0 && (
                                        <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                                          +{childRows.length} child
                                        </span>
                                      )}
                                      {(s.synonyms?.length || 0) > 0 && (
                                        <span className="text-[10px] text-slate-400">({s.synonyms.length} syn)</span>
                                      )}
                                    </div>
                                  </td>
                                  <td className="py-2.5 pr-3">
                                    <select
                                      aria-label={`Priority for ${s.skillName}`}
                                      value={effectiveTier}
                                      onChange={(e) => updateTierAt(realIdx, e.target.value as any)}
                                      className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
                                    >
                                      <option value="mandatory">Mandatory</option>
                                      <option value="required">Required</option>
                                      <option value="preferred">Preferred</option>
                                      <option value="supporting">Supporting</option>
                                    </select>
                                  </td>
                                  <td className="py-2.5 pr-3">
                                    <select
                                      aria-label={`Project requirement for ${s.skillName}`}
                                      value={s.matchRule}
                                      onChange={(e) => updateSkill(realIdx, 'matchRule', e.target.value)}
                                      className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-700 focus:border-indigo-500 focus:outline-none"
                                    >
                                      {effectiveTier === 'mandatory' ? (
                                        <>
                                          <option value="mandatory_current_or_previous">Current or Previous</option>
                                          <option value="mandatory_current_project">Current Project Only</option>
                                        </>
                                      ) : (
                                        <>
                                          <option value="preferred_current_or_previous">Current or Previous</option>
                                          <option value="additional_general">General / Listed</option>
                                        </>
                                      )}
                                    </select>
                                  </td>
                                  <td className="py-2.5 pr-3">
                                    <input
                                      type="number"
                                      min={0}
                                      max={30}
                                      step={0.5}
                                      aria-label={`Minimum years experience for ${s.skillName}`}
                                      value={s.minYearsExperience || ''}
                                      placeholder="Any"
                                      onChange={(e) => updateSkill(realIdx, 'minYearsExperience', Number(e.target.value) || 0)}
                                      className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-800"
                                    />
                                  </td>
                                  <td className="py-2.5 text-right whitespace-nowrap space-x-2">
                                    <button
                                      type="button"
                                      onClick={() => setExpandedPriorityIdx(isExpanded ? null : realIdx)}
                                      className="text-[11px] font-semibold text-indigo-600 hover:underline cursor-pointer"
                                    >
                                      {isExpanded ? 'Hide' : 'Expand'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setActiveConfigIndex(realIdx)}
                                      className="text-[11px] font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                                      title="Configure alternate keywords, OR alternatives, and removal"
                                    >
                                      Edit
                                    </button>
                                  </td>
                                </tr>
                                {isExpanded && (
                                  <tr className="bg-slate-50/80">
                                    <td colSpan={5} className="px-4 py-3 text-[11px] text-slate-600 space-y-2.5">
                                      <div className="space-y-1">
                                        {s.section && <p><strong>Source Section:</strong> {s.section}</p>}
                                        {s.classificationReason && <p><strong>Rationale:</strong> {s.classificationReason}</p>}
                                        {s.rawSnippet && <p><strong>JD Evidence:</strong> &ldquo;{s.rawSnippet}&rdquo;</p>}
                                      </div>

                                      {childRows.length > 0 && (
                                        <div className="rounded-lg border border-slate-200 bg-white p-2.5 space-y-1.5">
                                          <p className="text-[11px] font-bold text-slate-800">Child Skills &amp; Sub-Competencies ({childRows.length})</p>
                                          <div className="divide-y divide-slate-100">
                                            {childRows.map(({ row: ch, idx: chIdx }) => (
                                              <div key={`ch-${chIdx}`} className="py-1.5 flex flex-wrap items-center justify-between gap-2">
                                                <div className="min-w-0 flex-1">
                                                  <span className="font-semibold text-slate-800">{ch.skillName}</span>
                                                  {ch.section && <span className="ml-2 text-[10px] text-slate-500">({ch.section})</span>}
                                                </div>
                                                <div className="flex items-center gap-2">
                                                  <select
                                                    aria-label={`Priority for child ${ch.skillName}`}
                                                    value={getEffectiveTier(ch)}
                                                    onChange={(e) => updateTierAt(chIdx, e.target.value as any)}
                                                    className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700"
                                                  >
                                                    <option value="mandatory">Mandatory</option>
                                                    <option value="required">Required</option>
                                                    <option value="preferred">Preferred</option>
                                                    <option value="supporting">Supporting</option>
                                                  </select>
                                                  <button
                                                    type="button"
                                                    onClick={() => setActiveConfigIndex(chIdx)}
                                                    className="text-[10px] font-semibold text-indigo-600 hover:underline cursor-pointer"
                                                  >
                                                    Edit
                                                  </button>
                                                </div>
                                              </div>
                                            ))}
                                          </div>
                                        </div>
                                      )}

                                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                        <button
                                          type="button"
                                          onClick={() => setActiveConfigIndex(realIdx)}
                                          className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                                        >
                                          Configure Alternate Keywords &amp; OR Groups
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => removeSkillRow(realIdx)}
                                          disabled={skills.length <= 1}
                                          className="text-[11px] font-semibold text-rose-600 hover:underline disabled:opacity-40 cursor-pointer"
                                        >
                                          Remove Competency
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                )}
                              </React.Fragment>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* 3. AI SUGGESTIONS STRIP (Explicit Acceptance Required) */}
            {aiSuggestions.length > 0 && (
              <div className="rounded-xl border border-purple-200 bg-purple-50/60 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-purple-900">
                    <Sparkles className="h-3.5 w-3.5 text-purple-600" />
                    AI Suggested Missing Keywords & Alternatives ({aiSuggestions.length}):
                  </div>
                  <span className="text-[10px] text-purple-700">
                    Click + to add as optional keyword
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {aiSuggestions.map((sug) => (
                    <div
                      key={sug.id}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-xs border border-purple-200 shadow-2xs"
                    >
                      <button
                        type="button"
                        onClick={() => acceptSuggestion(sug)}
                        className="font-bold text-purple-900 hover:text-indigo-600 flex items-center gap-1"
                        title={sug.description}
                      >
                        <Plus className="h-3 w-3 text-purple-600" />
                        {sug.text}
                        {sug.targetSkillName && (
                          <span className="text-[10px] text-slate-500 font-normal">
                            (for {sug.targetSkillName})
                          </span>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => dismissSuggestion(sug.id)}
                        className="text-slate-400 hover:text-rose-600 ml-0.5"
                        title="Dismiss suggestion"
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ============================================================== */}
          {/* ADVANCED CONFIGURATION MODAL / POPOVER (ON CHIP CLICK)         */}
          {/* ============================================================== */}
          {activeConfigIndex !== null && skills[activeConfigIndex] && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-2xs">
              <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                      <Sliders className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        Configure: {skills[activeConfigIndex].skillName}
                      </h3>
                      <span className="text-[11px] text-slate-500">
                        Fine-tune synonyms, OR alternatives, and project evidence constraints
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveConfigIndex(null)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Field 1: Canonical Keyword Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Canonical Keyword Name:</label>
                  <input
                    type="text"
                    value={skills[activeConfigIndex].skillName}
                    onChange={(e) => updateSkill(activeConfigIndex, 'skillName', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 p-2 text-xs font-semibold focus:border-indigo-500"
                    required
                  />
                </div>

                {/* Field 2: Priority (Mandatory vs Optional Star) */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Requirement Priority:</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        updateSkill(activeConfigIndex, 'matchRule', 'mandatory_current_or_previous');
                        updateSkill(activeConfigIndex, 'weight', 9);
                      }}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border p-2 text-xs font-bold transition ${
                        skills[activeConfigIndex].matchRule.startsWith('mandatory')
                          ? 'border-amber-400 bg-amber-50 text-amber-900 shadow-2xs'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Star className={`h-4 w-4 ${skills[activeConfigIndex].matchRule.startsWith('mandatory') ? 'fill-amber-400 text-amber-500' : 'text-slate-400'}`} />
                      ★ Mandatory (Must Have)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateSkill(activeConfigIndex, 'matchRule', 'preferred_current_or_previous');
                        updateSkill(activeConfigIndex, 'weight', 6);
                      }}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border p-2 text-xs font-bold transition ${
                        !skills[activeConfigIndex].matchRule.startsWith('mandatory')
                          ? 'border-indigo-400 bg-indigo-50 text-indigo-900 shadow-2xs'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Star className="h-4 w-4 text-slate-400" />
                      Optional (Preferred Bonus)
                    </button>
                  </div>
                </div>

                {/* Field 3: Matching Logic (Single / OR / AND) */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Matching Logic Group:</label>
                  <select
                    value={skills[activeConfigIndex].groupType || 'single'}
                    onChange={(e) => updateSkill(activeConfigIndex, 'groupType', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 p-2 text-xs font-semibold bg-white"
                  >
                    <option value="single">Single Requirement</option>
                    <option value="or_alternative">Any One (OR Group — Acceptable Substitutes)</option>
                    <option value="and_composite">All Required (AND Composite)</option>
                  </select>

                  {/* OR Alternatives Configuration */}
                  {skills[activeConfigIndex].groupType === 'or_alternative' && (
                    <div className="mt-2 rounded-xl bg-purple-50/70 p-3 border border-purple-200 space-y-2">
                      <label className="block text-[11px] font-bold text-purple-900">
                        Recruiter-Approved OR Alternatives (Candidates with any of these will match):
                      </label>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {(skills[activeConfigIndex].acceptableAlternatives || []).map((alt, aIdx) => (
                          <span
                            key={aIdx}
                            className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-purple-800 border border-purple-200"
                          >
                            {alt}
                            <button
                              type="button"
                              onClick={() => removeAlternativeFromSkill(activeConfigIndex, aIdx)}
                              className="hover:text-rose-600"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                        {(skills[activeConfigIndex].acceptableAlternatives || []).length === 0 && (
                          <span className="text-[11px] text-purple-600 italic">No alternatives approved yet.</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={skills[activeConfigIndex].newAlternativeInput || ''}
                          onChange={(e) => updateSkill(activeConfigIndex, 'newAlternativeInput', e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addAlternativeToSkill(activeConfigIndex);
                            }
                          }}
                          placeholder="e.g. AWS CloudFormation, Pulumi..."
                          className="flex-1 rounded-lg border border-purple-200 bg-white px-2.5 py-1 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => addAlternativeToSkill(activeConfigIndex)}
                          className="rounded-lg bg-purple-600 px-3 py-1 text-xs font-bold text-white hover:bg-purple-700"
                        >
                          + Add Alt
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Field 4: Exact Synonyms & Aliases */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-slate-700">Exact Synonyms & CV Aliases:</label>
                    <button
                      type="button"
                      onClick={() => resolveSkillSynonyms(activeConfigIndex)}
                      disabled={!reviewId || skills[activeConfigIndex].resolvingSynonyms}
                      className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                    >
                      <RefreshCw className={`h-3 w-3 ${skills[activeConfigIndex].resolvingSynonyms ? 'animate-spin' : ''}`} />
                      Auto-Detect Synonyms
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 mb-2">
                    {skills[activeConfigIndex].synonyms.map((syn, synIdx) => (
                      <span
                        key={synIdx}
                        className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-700 font-medium"
                      >
                        {syn}
                        <button
                          type="button"
                          onClick={() => removeSynonymFromSkill(activeConfigIndex, synIdx)}
                          className="hover:text-rose-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                    {skills[activeConfigIndex].synonyms.length === 0 && (
                      <span className="text-[11px] text-slate-400 italic">No synonyms configured.</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={skills[activeConfigIndex].newSynonymInput || ''}
                      onChange={(e) => updateSkill(activeConfigIndex, 'newSynonymInput', e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addSynonymToSkill(activeConfigIndex);
                        }
                      }}
                      placeholder="Add true synonym..."
                      className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => addSynonymToSkill(activeConfigIndex)}
                      className="rounded-lg bg-slate-800 px-3 py-1 text-xs font-bold text-white hover:bg-slate-700"
                    >
                      + Add
                    </button>
                  </div>
                </div>

                {/* Field 5: Skill Category (6-Category Classification) */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Skill Category:</label>
                  <select
                    value={skills[activeConfigIndex].skillCategory || 'functional'}
                    onChange={(e) => {
                      updateSkill(activeConfigIndex, 'skillCategory', e.target.value);
                      setRecruiterModified(true);
                    }}
                    className="w-full rounded-xl border border-slate-300 p-2 text-xs bg-white font-medium"
                  >
                    <option value="technical">Technical Skills</option>
                    <option value="functional">Functional / Domain Skills</option>
                    <option value="communication">Communication Skills</option>
                    <option value="tools_technologies">Tools & Technologies</option>
                    <option value="process_specific">Process-Specific Skills</option>
                    <option value="certification">Certifications</option>
                  </select>
                </div>

                {/* Field 6: Project Evidence Constraint */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Candidate Project Evidence Constraint:</label>
                  <select
                    value={skills[activeConfigIndex].matchRule}
                    onChange={(e) => updateSkill(activeConfigIndex, 'matchRule', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 p-2 text-xs bg-white font-medium"
                  >
                    <option value="mandatory_current_project">Current Project Mandatory (Active in Daily Work)</option>
                    <option value="mandatory_current_or_previous">Current or Previous Project Mandatory</option>
                    <option value="preferred_current_or_previous">Current or Previous Project Preferred</option>
                    <option value="additional_general">General Knowledge Accepted (Coursework / Basic Exposure)</option>
                  </select>
                </div>

                {/* Field 6: Technical Component Evidence Gate */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(skills[activeConfigIndex].allowTechnicalEvidenceToSatisfyMandatory)}
                      onChange={(e) =>
                        updateSkill(
                          activeConfigIndex,
                          'allowTechnicalEvidenceToSatisfyMandatory',
                          e.target.checked
                        )
                      }
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <div>
                      <span className="block text-xs font-bold text-slate-800">
                        Allow technical component evidence to satisfy this mandatory skill
                      </span>
                      <span className="block text-[11px] text-slate-500 leading-relaxed mt-0.5">
                        Disabled by default. When enabled, related implementation components (e.g. sub-tools or modules like Control Room or Process Studio) can satisfy the mandatory gate, subject to project evidence constraints (awarding partial credit).
                      </span>
                    </div>
                  </label>
                </div>

                {/* Field 7: Parent Technology */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Parent Technology / Ecosystem (Optional):</label>
                  <input
                    type="text"
                    value={skills[activeConfigIndex].parentTechnology || ''}
                    onChange={(e) => updateSkill(activeConfigIndex, 'parentTechnology', e.target.value)}
                    placeholder="e.g. Amazon Web Services"
                    className="w-full rounded-xl border border-slate-300 p-2 text-xs"
                  />
                </div>

                {/* Modal Actions */}
                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      removeSkillRow(activeConfigIndex);
                      setActiveConfigIndex(null);
                    }}
                    disabled={skills.length <= 1}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-800 disabled:opacity-40 flex items-center gap-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove Keyword
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveConfigIndex(null)}
                    className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* SECTION 7: RECRUITER REVIEW & CONFLICT RESOLUTION              */}
          {/* ============================================================== */}
          {ehriScore !== null && (
            <div className="rounded-xl border border-indigo-200 bg-white p-4 shadow-xs space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    6. Recruiter Review • Domain:
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700 border border-indigo-200">
                    {domainDisplayName} • {jobFamily}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-600">EHRI Reliability:</span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-xs font-bold border ${
                      ehriScore >= 70
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : ehriScore >= 50
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-rose-50 text-rose-800 border-rose-200'
                    }`}
                  >
                    {ehriScore}/100 {ehriScore >= 70 ? '• High Confidence' : '• Review Required'}
                  </span>
                </div>
              </div>

              {(conflictWarnings.length > 0 || criticalWarnings.length > 0) && (
                <div className="rounded-lg bg-amber-50/80 p-3 border border-amber-200 text-xs text-amber-900 space-y-1.5">
                  <div className="flex items-center gap-1.5 font-bold text-amber-800">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    Conflicts & Review Advisories:
                  </div>
                  <ul className="list-disc pl-5 space-y-1 text-[11px]">
                    {conflictWarnings.map((cw, idx) => (
                      <li key={`cw-${idx}`} className="font-semibold text-rose-900">
                        {cw.message}
                      </li>
                    ))}
                    {criticalWarnings
                      .filter((w) => !conflictWarnings.some((cw) => cw.code === w))
                      .map((w, idx) => (
                        <li key={`crit-${idx}`}>
                          {w === 'CRITICAL_EXPERIENCE_UNSPECIFIED' && 'Experience range was unspecified in JD. Recruiter confirmation required.'}
                          {w === 'CRITICAL_NO_MANDATORY_REQUIREMENT' && 'No mandatory skills identified in JD. Please review mandatory/optional skills.'}
                          {w === 'CONFIRM_CORE_COMPETENCY_PRIORITIES' && 'Core skill priorities require recruiter confirmation before strict mandatory matching.'}
                          {w === 'CRITICAL_AMBIGUOUS_TITLE' && 'Job title is broad or ambiguous. Please review alternate designations.'}
                          {w === 'CRITICAL_NO_SKILLS_EXTRACTED' && 'No skills or competencies were extracted from the JD.'}
                          {![
                            'CRITICAL_EXPERIENCE_UNSPECIFIED',
                            'CRITICAL_NO_MANDATORY_REQUIREMENT',
                            'CONFIRM_CORE_COMPETENCY_PRIORITIES',
                            'CRITICAL_AMBIGUOUS_TITLE',
                            'CRITICAL_NO_SKILLS_EXTRACTED',
                          ].includes(w) && w}
                        </li>
                      ))}
                  </ul>
                  {recruiterAdvisory && <p className="text-[11px] font-medium text-amber-800 mt-1">{recruiterAdvisory}</p>}
                </div>
              )}

              <div className="rounded-lg border border-indigo-200 bg-indigo-50/50 p-2.5 flex items-center gap-2">
                <input
                  type="checkbox"
                  id="confirm-review"
                  checked={recruiterReviewConfirmed}
                  onChange={(e) => setRecruiterReviewConfirmed(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="confirm-review" className="text-xs font-bold text-slate-800 cursor-pointer">
                  I have reviewed and approved the primary designation, extracted skills, and any conflict warnings.
                </label>
              </div>
            </div>
          )}

          {/* Section 8: Activate Requirement */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-200">
            <p className="text-xs text-slate-600">{reviewId ? 'Confirm the skill rules before matching. Only skill edits will be saved.' : 'Manual preparation is free. Choose a service on the next screen.'}</p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate('/agency')}
                className="rounded-xl border border-slate-300 px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={
                  submitting ||
                  !title.trim() ||
                  (!jdDocument && !description.trim()) ||
                  (!!reviewId && analysisStatus !== 'completed') ||
                  (requiresRecruiterReview && !recruiterReviewConfirmed)
                }
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                {submitting ? 'Activating Requirement...' : reviewId ? 'Confirm skills and match' : 'Activate Requirement'}
              </button>
            </div>
          </div>
          </div>
        </form>
      </div>
    </div>
  );
};
