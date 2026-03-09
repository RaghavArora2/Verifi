'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { MobileShell } from '@/components/layout';
import { Button, Card, Badge, Progress } from '@/components/ui';
import { buildBasicChecklist } from '@/lib/staticChecklist';
import type { ChecklistStep, ChecklistSection } from '@/lib/checklistTypes';
import { REPORT_STORAGE_KEY, getGeneratedSections, clearGeneratedSections } from '@/lib/reportStorage';
import { track } from '@/lib/analytics';

type StepStatus = 'done' | 'problem' | undefined;

interface FlatStep extends ChecklistStep {
  sectionTitle: string;
}

function flattenSections(sections: ChecklistSection[]): FlatStep[] {
  const flat: FlatStep[] = [];
  for (const section of sections) {
    for (const step of section.steps) {
      flat.push({ ...step, sectionTitle: section.title });
    }
  }
  return flat;
}

function categoryLabel(category: string): string {
  if (category === 'identity') return 'Identity / IMEI';
  return category.charAt(0).toUpperCase() + category.slice(1);
}

export default function ChecklistPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const brand = searchParams.get('brand') ?? '';
  const model = searchParams.get('model') ?? '';
  const product = searchParams.get('product') ?? '';
  const checklistType = (searchParams.get('type') ?? 'basic') as 'basic' | 'advanced';

  const [sections, setSections] = useState<ChecklistSection[] | null>(null);

  useEffect(() => {
    if (!brand || !model) return;
    if (checklistType === 'advanced') {
      const stored = getGeneratedSections();
      if (stored?.basicChecklist?.length || stored?.advancedChecklist?.length) {
        setSections([...(stored.basicChecklist ?? []), ...(stored.advancedChecklist ?? [])]);
        clearGeneratedSections();
      } else {
        setSections(buildBasicChecklist(brand, model));
      }
    } else {
      setSections(buildBasicChecklist(brand, model));
    }
  }, [brand, model, checklistType]);

  const steps = useMemo(() => (sections ? flattenSections(sections) : []), [sections]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [stepStatus, setStepStatus] = useState<Record<string, StepStatus>>({});
  const [problemNotes, setProblemNotes] = useState<Record<string, string>>({});
  const [problemModalOpen, setProblemModalOpen] = useState(false);
  const [problemNoteDraft, setProblemNoteDraft] = useState('');
  const [showAllSteps, setShowAllSteps] = useState(false);

  const currentStep = steps[currentIndex];
  const isLastStep = currentIndex === steps.length - 1;
  const totalSteps = steps.length;

  useEffect(() => {
    if (sections && sections.length === 0 && (brand || model)) {
      router.replace('/verify');
    }
  }, [sections, brand, model, router]);

  const goToReport = useCallback(() => {
    const problemStepIds = steps.filter((s) => stepStatus[s.id] === 'problem').map((s) => s.id);
    const report = {
      product,
      brand,
      model,
      checklistType,
      totalSteps,
      stepStatus: { ...stepStatus },
      problemNotes: { ...problemNotes },
      problemStepIds,
    };
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(REPORT_STORAGE_KEY, JSON.stringify(report));
    }
    track('checklist_completed', { totalSteps, issueCount: problemStepIds.length });
    router.push('/report');
  }, [product, brand, model, checklistType, totalSteps, stepStatus, problemNotes, steps, router]);

  const markDone = useCallback(() => {
    if (!currentStep) return;
    setStepStatus((prev) => ({ ...prev, [currentStep.id]: 'done' }));
    if (isLastStep) {
      goToReport();
    } else {
      setCurrentIndex((i) => i + 1);
    }
  }, [currentStep, isLastStep, goToReport]);

  const openProblemModal = useCallback(() => {
    setProblemNoteDraft(problemNotes[currentStep?.id ?? ''] ?? '');
    setProblemModalOpen(true);
  }, [currentStep, problemNotes]);

  const confirmProblem = useCallback(() => {
    if (!currentStep) return;
    setStepStatus((prev) => ({ ...prev, [currentStep.id]: 'problem' }));
    setProblemNotes((prev) => ({ ...prev, [currentStep.id]: problemNoteDraft }));
    setProblemModalOpen(false);
    setProblemNoteDraft('');
    if (isLastStep) {
      goToReport();
    } else {
      setCurrentIndex((i) => i + 1);
    }
  }, [currentStep, isLastStep, problemNoteDraft, goToReport]);

  if (sections === null || steps.length === 0) {
    return (
      <MobileShell>
        <main className="page-container">
          <p className="text-body">{sections === null ? 'Loading checklist…' : 'No checklist. Redirecting…'}</p>
          <Link href="/verify" className="mt-4 text-primary-600 text-sm font-medium">
            Back to verify
          </Link>
        </main>
      </MobileShell>
    );
  }

  return (
    <MobileShell>
      <div className="flex flex-col min-h-screen">
        {/* Sticky top */}
        <header className="sticky top-0 z-10 bg-neutral-50 border-b border-neutral-200 px-4 py-3">
          <div className="max-w-md mx-auto space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-sm font-medium text-neutral-900 truncate">
                {product || 'Checklist'} {brand && `· ${brand}`}
              </span>
              <Badge variant={checklistType === 'advanced' ? 'advanced' : 'basic'}>
                {checklistType === 'advanced' ? 'Advanced' : 'Basic'}
              </Badge>
            </div>
            <Progress current={currentIndex + 1} total={totalSteps} />
          </div>
        </header>

        {/* Scrollable main */}
        <main className="flex-1 overflow-auto px-4 py-6 max-w-md mx-auto w-full">
          <div className="min-h-[200px]">
            {currentStep && (
              <Card key={currentStep.id}>
                <div className="card-padding space-y-4">
                  <Badge variant="basic" className="shrink-0">
                    {categoryLabel(currentStep.category)}
                  </Badge>
                  <h2 className="text-title">{currentStep.title}</h2>
                  {currentStep.description && (
                    <p className="text-body text-neutral-700">
                      {currentStep.description}
                    </p>
                  )}
                  {currentStep.critical && (
                    <details className="text-sm">
                      <summary className="cursor-pointer text-neutral-500 hover:text-neutral-700">
                        Why this matters
                      </summary>
                      <p className="mt-1 text-neutral-600">
                        This check helps avoid accepting a damaged or mismatched device.
                      </p>
                    </details>
                  )}
                </div>
              </Card>
            )}

            <button
              type="button"
              onClick={() => setShowAllSteps((v) => !v)}
              className="mt-4 text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              {showAllSteps ? 'Hide all steps' : 'View all steps'}
            </button>
            {showAllSteps && (
              <ul className="mt-2 space-y-1 text-sm">
                {steps.map((s, i) => (
                  <li key={s.id} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentIndex(i);
                        setShowAllSteps(false);
                      }}
                      className="min-h-[44px] flex-1 text-left px-2 rounded hover:bg-neutral-100 flex items-center gap-2"
                    >
                      <span className="text-neutral-500 w-6">{i + 1}.</span>
                      <span className={i === currentIndex ? 'font-medium' : ''}>
                        {s.title}
                      </span>
                      {stepStatus[s.id] === 'done' && (
                        <span className="text-success-600 ml-auto">✔</span>
                      )}
                      {stepStatus[s.id] === 'problem' && (
                        <span className="text-danger-600 ml-auto">❌</span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </main>

        {/* Sticky bottom */}
        <footer className="sticky bottom-0 bg-neutral-50 border-t border-neutral-200 px-4 py-4 max-w-md mx-auto w-full">
          <div className="space-y-3">
            <p className="text-center">
              <button
                type="button"
                onClick={openProblemModal}
                className="text-sm text-neutral-500 hover:text-neutral-700 underline"
              >
                Problem found?
              </button>
            </p>
            <div className="flex gap-3">
              <Button
                fullWidth
                onClick={markDone}
                className="min-h-[44px] transition-transform active:scale-[0.98]"
              >
                ✔ Done
              </Button>
              <Button
                fullWidth
                variant="secondary"
                onClick={openProblemModal}
                className="min-h-[44px] transition-transform active:scale-[0.98] border-danger-200 text-danger-700 hover:bg-danger-50"
              >
                ❌ Problem
              </Button>
            </div>
          </div>
        </footer>
      </div>

      {/* Problem modal: tap outside or Cancel to close */}
      {problemModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50"
          aria-modal
          role="dialog"
          aria-labelledby="problem-modal-title"
          onClick={(e) => e.target === e.currentTarget && (setProblemModalOpen(false), setProblemNoteDraft(''))}
        >
          <div
            className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-md max-h-[90vh] overflow-auto shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 space-y-4">
              <h3 id="problem-modal-title" className="text-title">
                What went wrong?
              </h3>
              <textarea
                value={problemNoteDraft}
                onChange={(e) => setProblemNoteDraft(e.target.value)}
                placeholder="Optional – describe the issue"
                rows={3}
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
              <div className="flex gap-3">
                <Button
                  fullWidth
                  variant="secondary"
                  onClick={() => {
                    setProblemModalOpen(false);
                    setProblemNoteDraft('');
                  }}
                  className="min-h-[44px]"
                >
                  Cancel
                </Button>
                <Button
                  fullWidth
                  onClick={confirmProblem}
                  className="min-h-[44px]"
                >
                  Mark as problem & continue
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </MobileShell>
  );
}
