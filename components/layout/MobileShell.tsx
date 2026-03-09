import { type ReactNode } from 'react';

export interface MobileShellProps {
  children: ReactNode;
  /** Optional top bar (logo, back button, title). Rendered above content with safe spacing. */
  topBar?: ReactNode;
  /** Optional; adds bottom padding for safe area on notched devices */
  className?: string;
}

export function MobileShell({ children, topBar, className = '' }: MobileShellProps) {
  return (
    <div
      className={[
        'min-h-screen bg-neutral-50 pt-4 pb-6',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {topBar && (
        <header className="px-4 mb-4 flex items-center">
          {topBar}
        </header>
      )}
      {children}
    </div>
  );
}
