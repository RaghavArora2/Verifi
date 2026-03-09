'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { MobileShell, PageHeader } from '@/components/layout';
import { Button, Card, Badge } from '@/components/ui';
import { buildBasicChecklist } from '@/lib/staticChecklist';
import { getStoredReport, clearStoredReport } from '@/lib/reportStorage';
import { track } from '@/lib/analytics';
import type { ChecklistSection } from '@/lib/checklistTypes';

type ProblemAdviceState = { adviceSummary: string; actions: string[] } | null;

export default function ReportPage() {
  const router = useRouter();
  const [report, setReport] = useState<ReturnType<typeof getStoredReport>>(null);
  const [copied, setCopied] = useState(false);
  const [advice, setAdvice] = useState<ProblemAdviceState>(null);

  useEffect(() => {
    setReport(getStoredReport());
  }, []);

  useEffect(() => {
    if (report) track('report_view', { hasIssues: report.problemStepIds.length > 0 });
  }, [report]);

  const sections = useMemo(() => {
    if (!report) return [];
    return buildBasicChecklist(report.brand, report.model);
  }, [report]);

  useEffect(() => {
    if (!report || report.problemStepIds.length === 0) return;
    const stepsById = new Map<string, { title: string; category: string }>();
    for (const section of sections) {
      for (const step of section.steps) {
        stepsById.set(step.id, { title: step.title, category: step.category });
      }
    }
    const problemSteps = report.problemStepIds
      .map((stepId) => {
        const meta = stepsById.get(stepId);
        if (!meta) return null;
        return {
          stepId,
          title: meta.title,
          category: meta.category,
          notes: report.problemNotes[stepId] || undefined,
        };
      })
      .filter((s): s is NonNullable<typeof s> => s !== null);
    if (problemSteps.length === 0) return;

    let cancelled = false;
    fetch('/api/problem-advice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ product: report.product, problemSteps }),
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed'))))
      .then((data: { adviceSummary?: string; actions?: string[] }) => {
        if (cancelled) return;
        setAdvice({
          adviceSummary: typeof data.adviceSummary === 'string' ? data.adviceSummary : '',
          actions: Array.isArray(data.actions) ? data.actions : [],
        });
      })
      .catch(() => {
        if (!cancelled) setAdvice(null);
      });
    return () => {
      cancelled = true;
    };
  }, [report, sections]);

  const passedCount = useMemo(() => {
    if (!report) return 0;
    return Object.values(report.stepStatus).filter((s) => s === 'done').length;
  }, [report]);

  const issueCount = report?.problemStepIds.length ?? 0;
  const hasIssues = issueCount > 0;

  const summaryText = useMemo(() => {
    if (!report) return '';
    const lines = [
      `Device: ${report.product}`,
      `Checks passed: ${passedCount} of ${report.totalSteps}`,
      `Issues: ${issueCount}`,
      '',
      'Verified via OpenBox Check',
    ];
    return lines.join('\n');
  }, [report, passedCount, issueCount]);

  const handleCopySummary = useCallback(async () => {
    if (!summaryText) return;
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }, [summaryText]);

  const handleStartNew = useCallback(() => {
    clearStoredReport();
    router.push('/verify');
  }, [router]);

  if (report === null) {
    return (
      <MobileShell>
        <main className="page-container">
          <PageHeader title="Verification report" />
          <p className="text-body text-neutral-600">
            No report data. Complete a checklist to see your verification report.
          </p>
          <Link href="/verify" className="mt-6 inline-block">
            <Button>Start a checklist</Button>
          </Link>
        </main>
      </MobileShell>
    );
  }

  return (
    <MobileShell>
      <main className="page-container space-y-6">
        <PageHeader title="Verification report" />

        {/* Main summary card */}
        <Card>
          <div className="card-padding space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-title">
                {report.product} {report.brand && `· ${report.brand}`}
              </span>
              <Badge variant={hasIssues ? 'problem' : 'ok'}>
                {hasIssues ? 'Issues detected' : 'Looks OK'}
              </Badge>
            </div>
            <div className="flex flex-wrap gap-4 text-sm text-neutral-600">
              <span>Total checks: {report.totalSteps}</span>
              <span>Passed: {passedCount}</span>
              <span>Issues: {issueCount}</span>
              <span>Time: —</span>
            </div>
          </div>
        </Card>

        {/* Verification summary card (shareable) */}
        <Card className="border-primary-200 bg-primary-50/30">
          <div className="card-padding space-y-4">
            <div className="text-sm text-neutral-800 whitespace-pre-line font-medium">
              Device: {report.product} | Checks passed: {passedCount} of {report.totalSteps} | Issues: {issueCount}
              <br />
              <span className="text-neutral-500 mt-2 block">Verified via OpenBox Check</span>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={handleCopySummary} className="min-h-[44px]">
                {copied ? 'Copied!' : 'Copy summary'}
              </Button>
              <Button variant="ghost" onClick={() => window.print?.()} className="min-h-[44px]">
                Download image
              </Button>
            </div>
          </div>
        </Card>

        {/* Detailed sections */}
        <div className="space-y-6">
          {sections.map((section) => (
            <div key={section.id}>
              <h3 className="text-lg font-semibold text-neutral-900 mb-3">
                {section.title}
              </h3>
              <ul className="space-y-2">
                {section.steps.map((step) => {
                  const status = report.stepStatus[step.id];
                  const note = report.problemNotes[step.id];
                  return (
                    <li key={step.id} className="flex flex-col gap-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-body font-medium">{step.title}</span>
                        <Badge variant={status === 'problem' ? 'problem' : 'ok'} className="shrink-0">
                          {status === 'problem' ? 'Problem' : 'OK'}
                        </Badge>
                      </div>
                      {step.description && (
                        <p className="text-caption">{step.description}</p>
                      )}
                      {status === 'problem' && note && (
                        <p className="text-caption text-danger-700 mt-0.5">Note: {note}</p>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Recommendation (AI when available, else static) */}
        {hasIssues && (
          <Card className="border-danger-200 bg-danger-50/30">
            <div className="card-padding space-y-3">
              <h3 className="text-title text-neutral-900">Recommendation</h3>
              {advice?.adviceSummary ? (
                <>
                  <p className="text-body text-neutral-800">{advice.adviceSummary}</p>
                  {advice.actions.length > 0 && (
                    <ul className="list-disc list-inside text-body text-neutral-700 space-y-1">
                      {advice.actions.map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                  )}
                </>
              ) : (
                <p className="text-body text-neutral-800">
                  If critical issues were found, consider rejecting the deal or asking for a different device.
                </p>
              )}
            </div>
          </Card>
        )}

        {/* Final CTA */}
        <div className="pt-4">
          <Button fullWidth onClick={handleStartNew} className="min-h-[44px]">
            Start a new checklist
          </Button>
        </div>
      </main>
    </MobileShell>
  );
}
