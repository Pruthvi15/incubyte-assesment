import { forwardRef, useId, type InputHTMLAttributes } from 'react';
import { Label } from 'radix-ui';
import { cn } from '../../lib/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

/**
 * Base text input with an optional Radix Label (properly associated via id) and
 * an optional error message.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, id, className, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <Label.Root htmlFor={inputId} className="text-sm font-medium text-neutral-700">
            {label}
          </Label.Root>
        )}
        <input
          id={inputId}
          ref={ref}
          className={cn(
            'h-10 w-full rounded-lg border bg-white px-3 text-sm text-neutral-900',
            'placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-400',
            error ? 'border-danger' : 'border-neutral-300',
            className,
          )}
          aria-invalid={error ? true : undefined}
          {...props}
        />
        {error && <span className="text-xs text-danger">{error}</span>}
      </div>
    );
  },
);

Input.displayName = 'Input';
