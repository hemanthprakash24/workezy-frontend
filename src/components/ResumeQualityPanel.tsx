import React, { useState } from 'react';

interface Period {
  period: string;
  attempts: number;
  aiCalls: number;
  aiFailures: number;
  pricedCalls: number;
  reportedUsd: number | null;
  extracted: number;
  extractionFailed: number;
  reviewNeeded: number;
  autoCorrected: number;
  critical: number;
  unresolvedCritical: number;
  accuracy: number | null;
  meanMs: number | null;
  verifiedChecks: number;
  auditFlagged: number;
  audited: number;
}
interface Quality extends Period {
  candidateConfirmations?: number;
  candidateCorrections?: number;
  initialRepairFindings?: number;
  recheckedRepairs?: number;
  falsePositives?: number;
  falseNegatives?: number;
  truePositives?: number;
  trueNegatives?: number;
  recommended?: number;
  informational?: number;
  currentParser: string;
  currentAudit: string;
  pending: number;
  activated: number;
  uploadErrors: number;
  employmentCorrections: number;
  confirmationItems: number;
  providerFallbacks: number;
  unsupported: number;
  checked: number;
  verifiedCorrect: number;
  conflicts: number;
  identityRejected: number;
  daily: Period[];
  weekly: Period[];
  monthly: Period[];
  versions: Period[];
  patterns: Record<string, number>;
  discrepancies: Record<string, number>;
  verifiedFields: { field: string; checked: number; incorrect: number }[];
  providers: {
    provider: string;
    model: string;
    phase: string;
    successful: number;
    calls: number;
    meanMs: number;
    input: number | null;
    output: number | null;
    metered: number;
    priced: number;
    costUsd: number | null;
  }[];
}
const views = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly', versions: 'Versions' };
const pct = (n: number | null) => (n == null ? '—' : n.toFixed(1) + '%');
const ms = (n: number | null) => (n == null ? '—' : n.toLocaleString() + ' ms');
const human = (key: string) => key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase());

function Counts({ title, values }: { title: string; values: Record<string, number> }) {
  const items = Object.entries(values).sort((a, b) => b[1] - a[1]);
  return (
    <div>
      <h4 className="mb-2 font-bold">{title}</h4>
      {!items.length && <p className="text-slate-500">None recorded</p>}
      {items.map(([key, n]) => (
        <div key={key} className="flex justify-between gap-4 border-b border-slate-100 py-1">
          <span>{human(key)}</span>
          <strong>{n.toLocaleString()}</strong>
        </div>
      ))}
    </div>
  );
}

export function ResumeQualityPanel({ data: q }: { data: Quality }) {
  const [view, setView] = useState<keyof typeof views>('daily');
  const [limit, setLimit] = useState(10);
  const rows = q[view];
  const items = [
    ['Upload attempts', q.attempts],
    ['Extracted', q.extracted],
    ['Failed extraction', q.extractionFailed],
    ['Review required', q.reviewNeeded],
    ['Automatic corrections', q.autoCorrected],
    ['Unresolved critical errors', q.unresolvedCritical],
    ['Mean processing time', ms(q.meanMs)],
    ['Audited accuracy', pct(q.accuracy)],
    ['Candidate confirmations',q.candidateConfirmations??0],
    ['Candidate corrections',q.candidateCorrections??0],
    ['Initial layout findings',q.initialRepairFindings??0],
    ['Repairs passing source checks',q.recheckedRepairs??0],
    ['Informational findings',q.informational??0],
    ['Recommended checks',q.recommended??0],
    ['False alerts',((q.falsePositives??0)+(q.trueNegatives??0))?q.falsePositives:'Unlabelled'],
    ['Missed alerts',((q.falseNegatives??0)+(q.truePositives??0))?q.falseNegatives:'Unlabelled'],
  ];
  return (
    <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-700 shadow-sm">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-bold text-slate-900">Resume quality</h3>
        <span className="text-xs text-slate-500">
          All recorded activity · Parser {q.currentParser} · Audit {q.currentAudit}
        </span>
      </header>
      <dl className="my-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {items.map(([label, n]) => (
          <div className="rounded-xl bg-slate-50 p-3" key={label}>
            <dt className="text-xs text-slate-600">{label}</dt>
            <dd className="mt-1 text-xl font-bold text-slate-900">{(n??0).toLocaleString()}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs leading-5">
        {q.pending} pending · {q.activated} activated · {q.uploadErrors} unsuccessful uploads ·{' '}
        {q.identityRejected} identity rejections · {q.conflicts} date conflicts · {q.providerFallbacks}{' '}
        rule-based fallbacks
      </p>
      <p className="text-xs leading-5">
        {q.auditFlagged} of {q.audited} automatic audits flagged · {q.unsupported} of {q.checked} source
        checks unsupported · {q.confirmationItems} review items · {q.employmentCorrections} candidate
        corrections
      </p>
      <p className="text-xs leading-5 text-slate-500">
        {q.verifiedChecks
          ? q.verifiedCorrect + ' of ' + q.verifiedChecks + ' independently checked fields correct.'
          : 'Accuracy is unavailable until independently labelled results are imported.'}{' '}
        Critical errors reflect the original extraction. {q.critical} uploads were affected.
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <h4 className="font-bold">Quality history</h4>
        <select
          aria-label="History grouping"
          className="rounded-lg border border-slate-300 px-3 py-2"
          value={view}
          onChange={(e) => {
            setView(e.target.value as keyof typeof views);
            setLimit(10);
          }}
        >
          {Object.entries(views).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full whitespace-nowrap text-right text-xs tabular-nums">
          <thead className="bg-slate-50">
            <tr>
              {[
                view === 'versions' ? 'Parser | Audit' : view === 'weekly' ? 'Week of (UTC)' : 'Period (UTC)',
                'Attempts',
                'Extracted',
                'Failed',
                'Review',
                'Auto fixes',
                'Critical',
                'Flagged / audited',
                'Accuracy',
                'Mean time',
                'AI failures / calls',
                'Priced calls',
                'Reported USD',
              ].map((h) => (
                <th key={h} className="p-2 first:text-left">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, limit).map((r) => (
              <tr key={r.period} className="border-b border-slate-100">
                {[
                  r.period,
                  r.attempts,
                  r.extracted,
                  r.extractionFailed,
                  r.reviewNeeded,
                  r.autoCorrected,
                  r.unresolvedCritical,
                  r.auditFlagged + ' / ' + r.audited,
                  pct(r.accuracy),
                  ms(r.meanMs),
                  r.aiFailures + ' / ' + r.aiCalls,
                  r.pricedCalls,
                  r.reportedUsd == null ? '—' : r.reportedUsd.toFixed(6),
                ].map((v, i) => (
                  <td key={i} className="p-2 first:text-left">
                    {v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="py-3 text-slate-500">No activity recorded.</p>}
      </div>
      {rows.length > limit && (
        <button className="mt-2 text-indigo-700" onClick={() => setLimit(limit + 20)}>
          Show more
        </button>
      )}
      <details className="mt-4 border-t pt-3">
        <summary className="cursor-pointer font-semibold">Discrepancies and recurring failures</summary>
        <div className="mt-3 grid gap-5 text-xs md:grid-cols-3">
          <Counts title="Field flags" values={q.discrepancies} />
          <Counts title="Failure patterns" values={q.patterns} />
          <div>
            <h4 className="mb-2 font-bold">Independent field errors</h4>
            {!q.verifiedFields.length && <p>None audited</p>}
            {q.verifiedFields.map((f) => (
              <p key={f.field}>
                {human(f.field)} · {f.incorrect} of {f.checked}
              </p>
            ))}
          </div>
        </div>
      </details>
      <details className="mt-3 border-t pt-3">
        <summary className="cursor-pointer font-semibold">AI providers, models and usage</summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full whitespace-nowrap text-right text-xs">
            <thead>
              <tr>
                {[
                  'Provider / model',
                  'Stage',
                  'Successful / calls',
                  'Mean time',
                  'Metered calls',
                  'Input tokens',
                  'Output tokens',
                  'Priced calls',
                  'Reported USD',
                ].map((h) => (
                  <th key={h} className="p-2 first:text-left">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {q.providers.map((p) => (
                <tr key={p.provider + p.model + p.phase}>
                  {[
                    p.provider + ' / ' + p.model,
                    p.phase,
                    p.successful + ' / ' + p.calls,
                    ms(p.meanMs),
                    p.metered,
                    p.input ?? '—',
                    p.output ?? '—',
                    p.priced,
                    p.costUsd == null ? '—' : p.costUsd.toFixed(6),
                  ].map((v, i) => (
                    <td key={i} className="p-2 first:text-left">
                      {v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {!q.providers.length && <p className="py-2 text-xs">No provider calls recorded.</p>}
          <p className="text-xs text-slate-500">
            Totals include only reported usage. A dash indicates unavailable data.
          </p>
        </div>
      </details>
    </section>
  );
}
