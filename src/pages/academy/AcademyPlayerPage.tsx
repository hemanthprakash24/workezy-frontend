import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, Award, ArrowLeft, BookOpen, Download } from 'lucide-react';
import { academyApi } from '../../api/academyApi';

export const AcademyPlayerPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<any>(null);
  const [activeLesson, setActiveLesson] = useState<any>(null);
  const [showAssessment, setShowAssessment] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [assessmentResult, setAssessmentResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCourse = async () => {
    if (!slug) return;
    try {
      setLoading(true);
      const res = await academyApi.getPlayerCourse(slug);
      setData(res.data);
      const allLessons = (res.data.modules || []).flatMap((m: any) => m.lessons || []);
      const lastId = res.data.progress?.lastLessonId;
      const resumeLesson = allLessons.find((l: any) => l._id === lastId) || allLessons[0] || null;
      setActiveLesson(resumeLesson);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to load course.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCourse();
  }, [slug]);

  const handleCompleteLesson = async (lessonId: string) => {
    if (!slug) return;
    const res = await academyApi.completeLesson(slug, lessonId);
    setData((prev: any) => ({ ...prev, progress: res.data.progress }));
  };

  const handleSubmitAssessment = async () => {
    if (!slug) return;
    const res = await academyApi.submitAssessment(slug, answers);
    setAssessmentResult(res.data);
    setData((prev: any) => ({
      ...prev,
      progress: res.data.progress,
      certificate: res.data.certificate || prev.certificate,
    }));
  };

  if (loading) return <div className="p-12 text-center text-sm text-slate-500">Loading course player...</div>;
  if (error || !data) {
    return (
      <div className="p-12 text-center max-w-md mx-auto">
        <p className="text-sm text-rose-600 font-semibold mb-4">{error || 'Access denied'}</p>
        <Link to={`/academy/${slug}`} className="text-indigo-600 text-sm font-semibold">← Go to Course Page</Link>
      </div>
    );
  }

  const completedSet = new Set<string>(data.progress?.completedLessonIds || []);

  return (
    <div className="min-h-[80vh] bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <Link to="/candidate" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to My Learning
            </Link>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">{data.course.title}</h1>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700">
            Progress: <span className="text-emerald-600">{data.progress?.progressPercent || 0}%</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Curriculum */}
          <div className="lg:col-span-1 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Curriculum</h2>
              <div className="space-y-4">
                {(data.modules || []).map((mod: any) => (
                  <div key={mod._id}>
                    <p className="text-xs font-bold text-slate-800 mb-1.5">{mod.title}</p>
                    <div className="space-y-1">
                      {(mod.lessons || []).map((l: any) => {
                        const isDone = completedSet.has(l._id);
                        const isActive = !showAssessment && activeLesson?._id === l._id;
                        return (
                          <button
                            key={l._id}
                            onClick={() => {
                              setShowAssessment(false);
                              setActiveLesson(l);
                            }}
                            className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center gap-2 transition ${
                              isActive ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <CheckCircle2 className={`h-3.5 w-3.5 shrink-0 ${isDone ? 'text-emerald-600' : 'text-slate-300'}`} />
                            <span className="truncate">{l.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {data.assessment && (
                <button
                  onClick={() => setShowAssessment(true)}
                  className={`mt-4 w-full rounded-xl py-2.5 px-3 text-xs font-bold border transition ${
                    showAssessment ? 'bg-slate-900 text-white border-slate-900' : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  }`}
                >
                  Final Assessment
                </button>
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {data.certificate && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Award className="h-8 w-8 text-emerald-600" />
                  <div>
                    <p className="text-sm font-bold text-emerald-950">Course Completion Certificate Issued!</p>
                    <p className="text-xs text-emerald-800">Certificate ID: {data.certificate.certificateId}</p>
                  </div>
                </div>
                <Link
                  to={`/academy/verify/${data.certificate.certificateId}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <Download className="h-3.5 w-3.5" /> View / Print Certificate
                </Link>
              </div>
            )}

            {showAssessment && data.assessment ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
                <h2 className="text-lg font-bold text-slate-900">{data.assessment.title}</h2>
                <p className="text-xs text-slate-500">Passing score required: {data.assessment.passingScorePercent}%</p>
                {data.assessment.questions.map((q: any, idx: number) => (
                  <div key={q.questionId} className="space-y-2 border-t border-slate-100 pt-4">
                    <p className="text-sm font-semibold text-slate-800">{idx + 1}. {q.prompt}</p>
                    <div className="space-y-1.5">
                      {q.options.map((opt: string, optIdx: number) => (
                        <label key={optIdx} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer p-2 rounded-lg hover:bg-slate-50">
                          <input
                            type="radio"
                            name={q.questionId}
                            checked={answers[q.questionId] === optIdx}
                            onChange={() => setAnswers((prev) => ({ ...prev, [q.questionId]: optIdx }))}
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
                <button
                  onClick={handleSubmitAssessment}
                  className="rounded-xl bg-slate-900 px-6 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
                >
                  Submit Assessment
                </button>
                {assessmentResult && (
                  <div className={`rounded-xl p-4 text-xs font-semibold ${assessmentResult.passed ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>
                    Score: {assessmentResult.scorePercent}% — {assessmentResult.passed ? 'Passed! Certificate generated.' : 'Please review lessons and try again.'}
                  </div>
                )}
              </div>
            ) : activeLesson ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600">
                  <BookOpen className="h-4 w-4" />
                  <span>{activeLesson.estimatedMinutes} min lesson</span>
                </div>
                <h2 className="text-xl font-bold text-slate-900">{activeLesson.title}</h2>
                <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{activeLesson.contentMarkdown}</div>

                {(activeLesson.keyTakeaways || []).length > 0 && (
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs font-bold text-slate-800 mb-2">Key Takeaways</p>
                    <ul className="list-disc pl-5 text-xs text-slate-600 space-y-1">
                      {activeLesson.keyTakeaways.map((t: string, i: number) => <li key={i}>{t}</li>)}
                    </ul>
                  </div>
                )}

                {activeLesson.exercisePrompt && (
                  <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
                    <p className="text-xs font-bold text-indigo-900 mb-1">Practical Exercise</p>
                    <p className="text-xs text-indigo-800">{activeLesson.exercisePrompt}</p>
                  </div>
                )}

                <div className="pt-4 border-t border-slate-100 flex justify-end">
                  <button
                    onClick={() => handleCompleteLesson(activeLesson._id)}
                    className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    {completedSet.has(activeLesson._id) ? 'Completed ✓' : 'Mark Lesson Complete'}
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};
