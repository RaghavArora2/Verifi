import { type HTMLAttributes } from 'react';

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  /** Current step (1-based) */
  current: number;
  /** Total number of steps */
  total: number;
  /** Optional label override; default is "Step {current} of {total}" */
  label?: string;
}

export function Progress({
  current,
  total,
  label,
  className = '',
  ...props
}: ProgressProps) {
  const value = total > 0 ? Math.min(1, Math.max(0, current / total)) : 0;
  const displayLabel =
    label ?? `Step ${current} of ${total}`;

  return (
    <div className={['w-full', className].filter(Boolean).join(' ')} {...props}>
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="text-sm font-medium text-neutral-700">
          {displayLabel}
        </span>
        {total > 0 && (
          <span className="text-caption">
            {current}/{total}
          </span>
        )}
      </div>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-neutral-200"
        role="progressbar"
        aria-valuenow={current}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-label={displayLabel}
      >
        <div
          className="h-full rounded-full bg-primary-500 transition-[width] duration-300 ease-out"
          style={{ width: `${value * 100}%` }}
        />
      </div>
    </div>
  );
}
