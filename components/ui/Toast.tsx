'use client';

import { type ReactNode } from 'react';

export interface ToastProps {
  open: boolean;
  message: ReactNode;
  onClose?: () => void;
  /** 'success' | 'neutral' | 'error' for optional styling */
  variant?: 'success' | 'neutral' | 'error';
}

const variantStyles = {
  success: 'bg-success-50 border-success-200 text-success-800',
  neutral: 'bg-neutral-50 border-neutral-200 text-neutral-800',
  error: 'bg-danger-50 border-danger-200 text-danger-800',
};

export function Toast({
  open,
  message,
  onClose,
  variant = 'neutral',
}: ToastProps) {
  if (!open) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={[
        'fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md rounded-lg border px-4 py-3 shadow-sm',
        variantStyles[variant],
      ].join(' ')}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium">{message}</p>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded p-1 hover:bg-black/5 focus:outline-none focus:ring-2 focus:ring-primary-500"
            aria-label="Dismiss"
          >
            <span className="text-neutral-500">×</span>
          </button>
        )}
      </div>
    </div>
  );
}
