import { type HTMLAttributes } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  as?: 'div' | 'section' | 'article';
}

export function Card({
  as: Component = 'div',
  className = '',
  children,
  ...props
}: CardProps) {
  return (
    <Component
      className={[
        'rounded-xl border border-neutral-200 bg-white shadow-sm',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </Component>
  );
}

export interface CardHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export function CardHeader({ children, className = '' }: CardHeaderProps) {
  return (
    <div className={['border-b border-neutral-100 p-4', className].join(' ')}>
      {children}
    </div>
  );
}

export interface CardBodyProps {
  children: React.ReactNode;
  className?: string;
  /** Use card-padding (p-4) by default; set false for custom padding */
  padding?: boolean;
}

export function CardBody({
  children,
  className = '',
  padding = true,
}: CardBodyProps) {
  return (
    <div
      className={[padding && 'card-padding', className].filter(Boolean).join(' ')}
    >
      {children}
    </div>
  );
}
