import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, Lock, Unlock, ShieldCheck, BookOpen } from 'lucide-react';
import { academyApi } from '../../api/academyApi';
import { useAuthStore } from '../../store/authStore';
import { CheckoutConsentBox } from '../../components/CheckoutConsentBox';
import { APPROVED_PRICING, POLICY_VERSION } from '../../config/merchantConfig';

export const AcademyCourseDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [policyAccepted, setPolicyAccepted] = useState(false);

  useEffect(() => {
    if (!slug) return;
    academyApi
      .getCourseDetail(slug)
      .then((res) => setData(res.data))
      .catch(() => {
        const fallback = APPROVED_PRICING.academyCourses.find((c) => c.slug === slug);
        if (fallback) {
          const gst = Math.round(fallback.basePrice * (APPROVED_PRICING.gstRatePercent / 100) * 100) / 100;
          setData({
            course: {
              _id: null,
              title: fallback.title,
              slug: fallback.slug,
              difficultyLevel: fallback.difficultyLevel,
              estimatedMinutes: fallback.estimatedMinutes,
              overview: fallback.shortDescription,
              learningObjectives: [
                'Structured self-paced modules and practical exercises',
                'End-of-course MCQ assessment & Workezzy completion certificate',
              ],
              targetAudience: fallback.targetAudience,
              prerequisites: [],
              deliveryFormat: 'Self-paced text lessons, exercises & MCQ assessment',
              accessValidityDays: 365,
              refundEligibility:
                'Eligible for refund review within 7 days if less than 20% completed and no certificate issued.',
              priceRupees: fallback.basePrice,
              pricing: {
                basePriceRupees: fallback.basePrice,
                gstAmountRupees: gst,
                gstRatePercent: APPROVED_PRICING.gstRatePercent,
                totalPayableRupees: Math.round((fallback.basePrice + gst) * 100) / 100,
              },
            },
            curriculum: [],
            assessmentQuestionCount: 0,
          });
        } else {
          setData(null);
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      const targetPath = `/academy/${data?.course?.slug || slug || ''}`;
      navigate(`/candidate/login?redirect=${encodeURIComponent(targetPath)}`);
      return;
    }
    if (!data?.course?._id) return;
    if (!policyAccepted) {
      alert('Please review and accept the Terms, Privacy, Refund & Cancellation, and Digital Delivery policies before checkout.');
      return;
    }
    try {
      setEnrolling(true);
      const orderRes = await academyApi.createCourseOrder(data.course._id, POLICY_VERSION);
      const order = orderRes.data?.order;
      if (!order) throw new Error('Order creation failed');

      if ((window as any).Razorpay && order.mode === 'live') {
        const rzp = new (window as any).Razorpay({
          key: order.keyId,
          amount: order.amount,
          currency: order.currency,
          name: 'Workezzy Academy',
          description: data.course.title,
          order_id: order.id,
          handler: async (resp: any) => {
            await academyApi.verifyPayment({
              orderId: resp.razorpay_order_id,
              paymentId: resp.razorpay_payment_id,
              signature: resp.razorpay_signature,
              itemType: 'academy_course_purchase',
              courseId: data.course._id,
            });
            navigate(`/academy/learn/${data.course.slug}`);
          },
        });
        rzp.open();
      } else {
        // Test-mode checkout simulation when Razorpay script is in test/offline mode
        const verifyRes = await academyApi.verifyPayment({
          orderId: order.id,
          paymentId: `pay_test_${Date.now()}`,
          signature: 'test_mode_signature',
          itemType: 'academy_course_purchase',
          courseId: data.course._id,
        });
        if (verifyRes.data?.success) {
          navigate(`/academy/learn/${data.course.slug}`);
        }
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || err.message;
      if (err?.response?.status === 409) {
        navigate(`/academy/learn/${data.course.slug}`);
      } else {
        alert(`Enrollment notice: ${msg}`);
      }
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-sm text-slate-500">Loading course details...</div>;
  }
  if (!data?.course) {
    return (
      <div className="p-12 text-center">
        <p className="text-sm text-slate-600 mb-4">Course not found.</p>
        <Link to="/academy" className="text-indigo-600 font-semibold text-sm">← Back to Academy</Link>
      </div>
    );
  }

  const { course, curriculum, assessmentQuestionCount } = data;
  const previewLesson = curriculum.flatMap((m: any) => m.lessons).find((l: any) => l.isFreePreview);

  return (
    <div className="min-h-[80vh] bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Link to="/academy" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 mb-6">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Workezzy Academy
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold mb-3">
                <span className="rounded-full bg-indigo-50 text-indigo-700 px-3 py-1">{course.difficultyLevel}</span>
                <span className="rounded-full bg-slate-100 text-slate-700 px-3 py-1 inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> {course.estimatedMinutes} minutes
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900">{course.title}</h1>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">{course.overview}</p>

              <div className="mt-6">
                <h2 className="text-sm font-bold text-slate-900 mb-2">Learning Objectives</h2>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {(course.learningObjectives || []).map((obj: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {previewLesson && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 mb-2">
                  <Unlock className="h-4 w-4" /> Free Sample Lesson: {previewLesson.title}
                </div>
                <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{previewLesson.contentMarkdown}</p>
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900 mb-4">Complete Curriculum</h2>
              <div className="space-y-4">
                {curriculum.map((mod: any) => (
                  <div key={mod._id} className="rounded-xl border border-slate-200 overflow-hidden">
                    <div className="bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 border-b border-slate-200">
                      {mod.title}
                    </div>
                    <div className="divide-y divide-slate-100">
                      {mod.lessons.map((l: any) => (
                        <div key={l._id} className="px-4 py-2.5 flex items-center justify-between text-xs">
                          <span className="flex items-center gap-2 text-slate-700">
                            {l.isFreePreview ? <Unlock className="h-3.5 w-3.5 text-emerald-600" /> : <Lock className="h-3.5 w-3.5 text-slate-400" />}
                            {l.title}
                          </span>
                          <span className="text-slate-400">{l.estimatedMinutes} min</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                {assessmentQuestionCount > 0 && (
                  <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 px-4 py-3 text-xs font-semibold text-indigo-900">
                    Final MCQ Assessment ({assessmentQuestionCount} questions) + Completion Certificate
                  </div>
                )}
              </div>
            </div>

            {(course.faqs || []).length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-base font-bold text-slate-900 mb-3">Frequently Asked Questions</h2>
                <div className="space-y-3 text-xs">
                  {course.faqs.map((f: any, idx: number) => (
                    <div key={idx}>
                      <p className="font-bold text-slate-800">{f.question}</p>
                      <p className="text-slate-600 mt-0.5">{f.answer}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sticky top-20">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Course Fee</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-black text-slate-900">₹{course.pricing?.basePriceRupees ?? course.priceRupees}</span>
                <span className="text-xs text-slate-500">
                  + ₹{course.pricing?.gstAmountRupees ?? 0} GST ({course.pricing?.gstRatePercent ?? 18}%)
                </span>
              </div>
              <p className="mt-1 text-xs font-semibold text-emerald-700">
                Total Payable: ₹{course.pricing?.totalPayableRupees ?? course.priceRupees}
              </p>

              <CheckoutConsentBox
                accepted={policyAccepted}
                onChange={setPolicyAccepted}
                productLabel={course.title}
              />

              <button
                onClick={handleEnroll}
                disabled={enrolling || (isAuthenticated && !policyAccepted)}
                className="mt-4 w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60 transition inline-flex items-center justify-center gap-2"
              >
                <BookOpen className="h-4 w-4" />
                {enrolling ? 'Preparing Checkout...' : isAuthenticated ? 'Enroll Now' : 'Sign In to Enroll'}
              </button>

              <div className="mt-5 space-y-2.5 text-xs text-slate-600 border-t border-slate-100 pt-4">
                <p><strong>Target Audience:</strong> {course.targetAudience}</p>
                <p><strong>Prerequisites:</strong> {(course.prerequisites || []).join(', ') || 'None'}</p>
                <p><strong>Format:</strong> {course.deliveryFormat}</p>
                <p><strong>Access Validity:</strong> {course.accessValidityDays} days</p>
                <p><strong>Refund Policy:</strong> {course.refundEligibility}</p>
                <p className="flex items-start gap-1.5 text-[11px] text-slate-500 pt-1">
                  <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Includes Workezzy Academy Course Completion Certificate (non-accredited).</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
