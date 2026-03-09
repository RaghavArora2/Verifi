import { type ReactNode } from 'react';

export interface SectionHeaderProps {
  /** Section title (slightly smaller than page title) */
  title: ReactNode;
  /** Optional description */
  description?: ReactNode;
  className?: string;
}

export function SectionHeader({
  title,
  description,
  className = '',
}: SectionHeaderProps) {
  return (
    <div className={['mb-4', className].filter(Boolean).join(' ')}>
      <h2 className="text-title">{title}</h2>
      {description && (
        <p className="text-body mt-0.5 text-sm">{description}</p>
      )}
    </div>
  );
}
