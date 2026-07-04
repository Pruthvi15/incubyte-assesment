import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: ReactNode;
  description?: ReactNode;
}

/** Base surface container used across pages. */
export function Card({ title, description, className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-card border border-neutral-200 bg-white p-6 shadow-sm',
        className,
      )}
      {...props}
    >
      {(title || description) && (
        <div className="mb-4">
          {title && <h3 className="text-lg font-semibold text-neutral-900">{title}</h3>}
          {description && <p className="mt-1 text-sm text-neutral-500">{description}</p>}
        </div>
      )}
      {children}
    </div>
  );
}
