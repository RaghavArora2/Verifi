'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { resolveProduct } from '@/lib/productResolver';
import { buildBasicChecklist } from '@/lib/staticChecklist';
import { setGeneratedSections, clearGeneratedSections } from '@/lib/reportStorage';
import { track } from '@/lib/analytics';
import { ChecklistSkeleton } from '@/components/ui';

const BRANDS = [
  { id: 'Apple', label: 'Apple', placeholder: 'iPhone 15' },
  { id: 'Samsung', label: 'Samsung', placeholder: 'S23 Ultra' },
  { id: 'OnePlus', label: 'OnePlus', placeholder: 'OnePlus 12' },
  { id: 'Xiaomi', label: 'Xiaomi', placeholder: 'Xiaomi 14' },
] as const;

type ChecklistType = 'basic' | 'advanced';

function IconSearch() {
  return (
    <svg className="w-6 h-6 text-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  );
}
function IconArrowBack() {
  return (
    <svg className="w-6 h-6 text-gray-100" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
    </svg>
  );
}
function IconArrowForward() {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
    </svg>
  );
}
function IconAutoAwesome() {
  return (
    <svg className="w-5 h-5 text-brand" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path d="M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7 5l1.25-2.75L15 9l-2.75-1.25L12 5l-1.25 2.75L8 9l2.75 1.25L12 14zm-7 5l1.25-2.75L8 14l-2.75-1.25L5 10 3.75 12.75 1 14l2.75 1.25L5 18l1.25 2.75L8 23l2.75-1.25L12 18z" />
    </svg>
  );
}

export default function VerifyPage() {
  const router = useRouter();
  const [productQuery, setProductQuery] = useState('');
  const [checklistType, setChecklistType] = useState<ChecklistType>('basic');
  const [resolved, setResolved] = useState<ReturnType<typeof resolveProduct>>(null);
  const [validationError, setValidationError] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [apiMessage, setApiMessage] = useState('');

  useEffect(() => {
    track('verify_started');
  }, []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setProductQuery(e.target.value);
    setResolved(null);
    setValidationError('');
  }, []);

  const handleBrandChip = useCallback((placeholder: string) => {
    setProductQuery(placeholder);
    const result = resolveProduct(placeholder);
    setResolved(result);
    setValidationError('');
  }, []);

  const handleSubmit = useCallback(async () => {
    const trimmed = productQuery.trim();
    if (!trimmed) {
      setValidationError('Please enter a phone name');
      return;
    }
    const result = resolveProduct(trimmed);
    if (!result) {
      setValidationError("We don't support this brand yet. Try Apple, Samsung, OnePlus or Xiaomi.");
      return;
    }
    setResolved(result);
    setValidationError('');
    setApiMessage('');

    const basicSections = buildBasicChecklist(result.brand, result.templateKey);
    if (basicSections.length === 0) {
      setValidationError("Couldn't build a checklist for this model. Try a different name.");
      return;
    }

    const params = new URLSearchParams({
      brand: result.brand,
      model: result.templateKey,
      product: result.model,
      type: checklistType,
    });

    if (checklistType === 'advanced') {
      setIsGenerating(true);
      try {
        const res = await fetch('/api/checklist/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            productQuery: trimmed,
            brand: result.brand,
            checklistType: 'advanced',
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? 'Request failed');
        clearGeneratedSections();
        if (data.advancedAvailable && data.advancedChecklist?.length > 0) {
          setGeneratedSections({
            basicChecklist: data.basicChecklist,
            advancedChecklist: data.advancedChecklist,
          });
        } else {
          setApiMessage('Advanced checklist unavailable, using basic.');
        }
        router.push(`/checklist?${params.toString()}`);
      } catch {
        setApiMessage('Something went wrong. Using basic checklist.');
        params.set('type', 'basic');
        router.push(`/checklist?${params.toString()}`);
      } finally {
        setIsGenerating(false);
      }
    } else {
      router.push(`/checklist?${params.toString()}`);
    }
  }, [productQuery, checklistType, router]);

  return (
    <div className="min-h-screen bg-dark-bg text-gray-100 font-sans antialiased overflow-x-hidden hero-gradient flex flex-col">
      {/* Top nav */}
      <header className="relative z-10 flex items-center justify-between p-4 bg-transparent">
        <Link
          href="/"
          aria-label="Go back"
          className="flex items-center justify-center size-11 rounded-full hover:bg-white/10 transition-colors"
        >
          <IconArrowBack />
        </Link>
        <h2 className="text-gray-100 text-lg font-semibold tracking-tight">Verify device</h2>
        <div className="size-11" aria-hidden />
      </header>

      <main className="relative z-10 flex-1 w-full max-w-2xl mx-auto px-6 pb-12 pt-4">
        {/* Hero header */}
        <section className="mb-10">
          <h1 className="text-gray-100 text-4xl md:text-5xl font-extrabold tracking-tight mb-6 leading-[1.1]">
            What phone are you checking?
          </h1>
          <p className="text-lg text-gray-400 mb-10 leading-relaxed">
            We&apos;ll tailor the checklist to your specific model and hardware specifications.
          </p>
        </section>

        {/* Search */}
        <section className="space-y-6 mb-12">
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
              <IconSearch />
            </div>
            <input
              type="text"
              value={productQuery}
              onChange={handleInputChange}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              placeholder="e.g. iPhone 15 Pro, S24 Ultra"
              aria-label="Phone model"
              aria-invalid={!!validationError}
              className="block w-full h-16 pl-14 pr-6 bg-dark-card/50 border border-white/10 rounded-2xl text-gray-100 placeholder:text-gray-500 focus:ring-2 focus:ring-brand focus:border-transparent transition-all text-lg font-medium glass-card disabled:opacity-60"
              disabled={isGenerating}
            />
          </div>
          {validationError && (
            <p className="text-sm text-red-400" role="alert">
              {validationError}
            </p>
          )}
          {resolved && (
            <p className="text-sm text-brand font-medium">
              Detected: {resolved.brand} – {resolved.model}
            </p>
          )}

          {/* Quick select chips */}
          <div className="flex flex-wrap gap-3 overflow-x-auto pb-2 no-scrollbar">
            {BRANDS.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => handleBrandChip(b.placeholder)}
                className="flex h-11 items-center justify-center gap-2 rounded-xl bg-dark-card/50 border border-white/10 px-5 hover:bg-brand/20 transition-all text-gray-300 hover:text-white glass-card"
              >
                <span className="text-slate-200 text-sm font-medium">{b.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Checklist type */}
        <section className="space-y-4 mb-14">
          <label className="text-slate-400 text-sm font-semibold uppercase tracking-widest ml-1">
            Select checklist type
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setChecklistType('basic')}
              className={`flex flex-col p-6 rounded-2xl border transition-all cursor-pointer glass-card text-left ${
                checklistType === 'basic'
                  ? 'border-brand bg-brand/10 shadow-[0_0_20px_rgba(0,163,255,0.2)]'
                  : 'border-white/10 bg-dark-card/50 hover:bg-brand/5'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <span className="text-gray-100 font-bold text-lg">Basic</span>
                <span className="text-brand text-xs font-bold bg-brand/10 px-2 py-0.5 rounded border border-brand/20">
                  FREE
                </span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                Standard visual and functional verification points.
              </p>
            </button>
            <button
              type="button"
              onClick={() => setChecklistType('advanced')}
              className={`flex flex-col p-6 rounded-2xl border transition-all cursor-pointer glass-card text-left ${
                checklistType === 'advanced'
                  ? 'border-brand bg-brand/10 shadow-[0_0_20px_rgba(0,163,255,0.2)]'
                  : 'border-white/10 bg-dark-card/50 hover:bg-brand/5'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex flex-col">
                  <span className="text-gray-100 font-bold text-lg">Advanced (AI)</span>
                  <span className="text-[10px] text-brand font-bold uppercase tracking-tight">
                    Beta · Requires internet
                  </span>
                </div>
                <IconAutoAwesome />
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                Hardware diagnostics and AI-powered cosmetic analysis.
              </p>
            </button>
          </div>
        </section>

        {apiMessage && (
          <p className="message-warning mb-4" role="alert">
            {apiMessage}
          </p>
        )}

        {isGenerating && (
          <div className="space-y-2 mb-6" aria-live="polite">
            <p className="text-sm text-gray-400">Generating your checklist…</p>
            <ChecklistSkeleton />
          </div>
        )}

        {/* CTA */}
        <section className="sticky bottom-8">
          <button
            type="button"
            onClick={() => handleSubmit()}
            disabled={isGenerating}
            className="w-full bg-brand hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:hover:scale-100 text-white font-bold py-5 rounded-2xl text-xl shadow-[0_0_30px_rgba(0,163,255,0.4)] transition-all flex items-center justify-center gap-3"
          >
            {isGenerating ? (
              <>
                <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />
                <span>Generating…</span>
              </>
            ) : (
              <>
                <span>Start checklist</span>
                <IconArrowForward />
              </>
            )}
          </button>
          <p className="text-center text-gray-500 text-xs uppercase tracking-widest font-semibold mt-4">
            Takes about 5–10 minutes to complete.
          </p>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-black py-12 px-6 border-t border-dark-border mt-auto">
        <div className="max-w-2xl mx-auto flex flex-wrap justify-center gap-x-8 gap-y-4">
          <Link href="#" className="text-gray-500 hover:text-brand transition-colors text-sm font-medium">
            Privacy policy
          </Link>
          <Link href="#" className="text-gray-500 hover:text-brand transition-colors text-sm font-medium">
            Terms of use
          </Link>
          <Link href="#" className="text-gray-500 hover:text-brand transition-colors text-sm font-medium">
            Support
          </Link>
        </div>
        <p className="text-center mt-6 text-gray-600 text-xs">
          OpenBox Check. Not affiliated with OLX or Facebook. Use at your own risk.
        </p>
      </footer>
    </div>
  );
}
