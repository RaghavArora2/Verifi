import { type HTMLAttributes } from 'react';

export type BadgeVariant = 'ok' | 'problem' | 'basic' | 'advanced';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant: BadgeVariant;
  children: React.ReactNode;
}

const variantStyles: Record<BadgeVariant, string> = {
  ok: 'bg-success-100 text-success-800',
  problem: 'bg-danger-100 text-danger-800',
  basic: 'bg-neutral-100 text-neutral-700',
  advanced: 'bg-primary-100 text-primary-700',
};

export function Badge({
  variant,
  children,
  className = '',
  ...props
}: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium',
        variantStyles[variant],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </span>
  );
}
