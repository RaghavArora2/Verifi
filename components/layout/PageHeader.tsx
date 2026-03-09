import { type ReactNode } from 'react';

export interface PageHeaderProps {
  /** Main heading */
  title: ReactNode;
  /** Optional subtitle or description below the title */
  description?: ReactNode;
  /** Optional content to the right of the title (e.g. badge) */
  action?: ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  description,
  action,
  className = '',
}: PageHeaderProps) {
  return (
    <div className={['mb-6', className].filter(Boolean).join(' ')}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-title">{title}</h1>
          {description && (
            <p className="text-body mt-1">{description}</p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}
