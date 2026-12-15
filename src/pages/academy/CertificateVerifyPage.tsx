import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Award, CheckCircle2, Printer } from 'lucide-react';
import { academyApi } from '../../api/academyApi';

export const CertificateVerifyPage: React.FC = () => {
  const { certificateId } = useParams<{ certificateId: string }>();
  const [cert, setCert] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!certificateId) return;
    academyApi
      .verifyCertificate(certificateId)
      .then((res) => setCert(res.data))
      .catch(() => setCert(null))
      .finally(() => setLoading(false));
  }, [certificateId]);

  if (loading) return <div className="p-12 text-center text-sm text-slate-500">Verifying certificate...</div>;
  if (!cert?.valid) {
    return (
      <div className="p-12 text-center">
        <p className="text-sm font-semibold text-rose-600 mb-3">Certificate not found or invalid.</p>
        <Link to="/academy" className="text-indigo-600 text-xs font-semibold">Back to Academy</Link>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-slate-100 py-12 px-4">
      <div className="mx-auto max-w-3xl rounded-3xl border-4 border-slate-900 bg-white p-10 text-center shadow-lg">
        <Award className="h-14 w-14 text-emerald-600 mx-auto mb-3" />
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Workezzy Academy</p>
        <h1 className="mt-2 text-2xl sm:text-3xl font-black text-slate-900">Certificate of Course Completion</h1>
        <p className="mt-6 text-sm text-slate-600">This certifies that</p>
        <p className="mt-2 text-2xl font-bold text-slate-900">{cert.learnerName}</p>
        <p className="mt-4 text-sm text-slate-600">has successfully completed the career development course</p>
        <p className="mt-2 text-xl font-bold text-indigo-700">{cert.courseTitle}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500 border-t border-slate-200 pt-6">
          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
            <CheckCircle2 className="h-4 w-4" /> Verified ID: {cert.certificateId}
          </span>
          <span>Issued: {new Date(cert.issuedAt).toLocaleDateString()}</span>
        </div>
        <p className="mt-4 text-[11px] text-slate-400">
          Workezzy Academy Course Completion Certificate. Non-accredited skill development completion record.
        </p>
        <button
          onClick={() => window.print()}
          className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white print:hidden"
        >
          <Printer className="h-3.5 w-3.5" /> Print / Save as PDF
        </button>
      </div>
    </div>
  );
};
