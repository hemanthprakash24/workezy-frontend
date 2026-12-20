import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, Layers, ArrowRight, GraduationCap } from 'lucide-react';
import { academyApi } from '../../api/academyApi';
import { APPROVED_PRICING } from '../../config/merchantConfig';
import { SeoHead, PREFERRED_ORIGIN } from '../../components/SeoHead';

const FALLBACK_COURSES = APPROVED_PRICING.academyCourses.map((c) => ({
  _id: c.slug,
  title: c.title,
  slug: c.slug,
  priceRupees: c.basePrice,
  gstRatePercent: APPROVED_PRICING.gstRatePercent,
  estimatedMinutes: c.estimatedMinutes,
  difficultyLevel: c.difficultyLevel,
  targetAudience: c.targetAudience,
  shortDescription: c.shortDescription,
  lessonCount: c.lessonCount,
}));

export const AcademyCatalogPage: React.FC = () => {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const loadCourses = () => {
    setLoading(true);
    setLoadError(false);
    academyApi
      .getCourses()
      .then((res) => {
        const list = res.data?.courses || [];
        setCourses(list.length > 0 ? list : FALLBACK_COURSES);
      })
      .catch(() => {
        setCourses(FALLBACK_COURSES);
        setLoadError(true);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCourses();
  }, []);

  return (
    <div className="min-h-[80vh] bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <SeoHead
        title="Workezzy Academy — Career Development & Recruitment Courses"
        description="Self-paced online career development and HR recruitment courses with practical exercises, assessments, and verifiable digital completion certificates."
        canonicalPath="/academy"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${PREFERRED_ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Workezzy Academy', item: `${PREFERRED_ORIGIN}/academy` },
          ],
        }}
      />
      <div className="mx-auto max-w-7xl">
        <div className="rounded-3xl bg-slate-900 px-6 py-12 sm:px-12 text-white shadow-sm mb-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300 mb-4">
            <GraduationCap className="h-4 w-4" />
            <span>Workezzy Academy</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Build Your Skills. Boost Your Career.
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
            Practical, affordable career development courses designed to help freshers, experienced professionals, and recruitment professionals improve their career readiness.
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Self-paced educational courses with completion certificates. Course enrollment is optional and does not guarantee employment or salary outcomes.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 rounded-2xl border border-slate-200 bg-white animate-pulse p-6" />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <p className="text-sm font-semibold text-slate-800">
              {loadError
                ? 'Unable to load Academy courses right now. Our backend service may be starting up or updating.'
                : 'No published courses are available yet.'}
            </p>
            <button
              type="button"
              onClick={loadCourses}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition"
            >
              Retry Loading Courses
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <div
                key={course._id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden hover:shadow-md transition"
              >
                <div className="h-32 bg-gradient-to-br from-slate-900 via-indigo-950 to-emerald-900 p-5 flex flex-col justify-between text-white">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="rounded-full bg-white/15 px-2.5 py-0.5">{course.difficultyLevel}</span>
                    <span className="rounded-full bg-emerald-500/25 px-2.5 py-0.5 text-emerald-200">
                      ₹{course.priceRupees}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold leading-snug">{course.title}</h2>
                </div>

                <div className="flex-1 p-5 flex flex-col">
                  <p className="text-xs text-slate-600 leading-relaxed mb-4">{course.shortDescription}</p>
                  <div className="text-[11px] text-slate-500 space-y-1.5 mb-5">
                    <p><strong className="text-slate-700">Audience:</strong> {course.targetAudience}</p>
                    <div className="flex items-center gap-4 pt-1">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-indigo-600" />
                        {course.estimatedMinutes} mins
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Layers className="h-3.5 w-3.5 text-emerald-600" />
                        {course.lessonCount || 0} lessons
                      </span>
                    </div>
                  </div>

                  <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-lg font-black text-slate-900">₹{course.priceRupees}</span>
                      <span className="ml-1 text-[11px] text-slate-500">+ {course.gstRatePercent ?? 18}% GST</span>
                    </div>
                    <Link
                      to={`/academy/${course.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 transition"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      View &amp; Enroll
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
