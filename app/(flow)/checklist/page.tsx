import { Suspense } from 'react';
import Link from 'next/link';
import { MobileShell } from '@/components/layout';
import { ChecklistContent } from './ChecklistContent';

function ChecklistFallback() {
  return (
    <MobileShell>
      <main className="page-container">
        <p className="text-body">Loading checklist…</p>
        <Link href="/verify" className="mt-4 text-primary-600 text-sm font-medium">
          Back to verify
        </Link>
      </main>
    </MobileShell>
  );
}

export default function ChecklistPage() {
  return (
    <Suspense fallback={<ChecklistFallback />}>
      <ChecklistContent />
    </Suspense>
  );
}
