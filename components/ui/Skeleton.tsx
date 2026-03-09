import { type HTMLAttributes } from 'react';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** Optional class for custom height/width */
  className?: string;
}

/**
 * Shimmer placeholder for loading states (e.g. generating advanced checklist).
 */
export function Skeleton({ className = '', ...props }: SkeletonProps) {
  return (
    <div
      className={['rounded-lg bg-neutral-200', className].filter(Boolean).join(' ')}
      style={{ animation: 'shimmer 1.5s ease-in-out infinite' }}
      aria-hidden
      {...props}
    />
  );
}

/** Full-width card-style skeleton for checklist generation loading */
export function ChecklistSkeleton() {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white shadow-sm p-4 space-y-4">
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-10 w-full rounded-lg mt-2" />
    </div>
  );
}
