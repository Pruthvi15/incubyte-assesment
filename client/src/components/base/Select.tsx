import { useId } from 'react';
import { Select as RadixSelect, Label } from 'radix-ui';
import { cn } from '../../lib/cn';

export interface SelectOption {
  label: string;
  value: string;
}

export interface SelectProps {
  /** Current value; `''` means nothing selected (placeholder shows). */
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  label?: string;
  error?: string;
  id?: string;
  /**
   * When set, prepends an item that clears the selection back to `''`. Used by
   * filters (e.g. "All departments"). Radix forbids an empty Item value, so the
   * clear item uses an internal sentinel translated back to `''`.
   */
  clearLabel?: string;
  disabled?: boolean;
}

const CLEAR = '__clear__';

/**
 * Styled single-select built on Radix `Select` (portalled, keyboard-navigable),
 * mirroring the base `Input` API (`label`/`error`). Used by the create form and
 * the list filters.
 */
export function Select({
  value,
  onValueChange,
  options,
  placeholder,
  label,
  error,
  id,
  clearLabel,
  disabled,
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <Label.Root htmlFor={selectId} className="text-sm font-medium text-neutral-700">
          {label}
        </Label.Root>
      )}
      <RadixSelect.Root
        value={value}
        onValueChange={(next) => onValueChange(next === CLEAR ? '' : next)}
        disabled={disabled}
      >
        <RadixSelect.Trigger
          id={selectId}
          aria-invalid={error ? true : undefined}
          className={cn(
            'inline-flex h-10 w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 text-sm',
            'text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-400 disabled:opacity-50',
            'data-[placeholder]:text-neutral-400',
            error ? 'border-danger' : 'border-neutral-300',
          )}
        >
          <RadixSelect.Value placeholder={placeholder} />
          <RadixSelect.Icon className="text-neutral-400">▾</RadixSelect.Icon>
        </RadixSelect.Trigger>
        <RadixSelect.Portal>
          <RadixSelect.Content
            position="popper"
            sideOffset={4}
            className="z-50 max-h-64 overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-lg"
          >
            <RadixSelect.Viewport className="p-1">
              {clearLabel && (
                <SelectItem value={CLEAR} className="text-neutral-500">
                  {clearLabel}
                </SelectItem>
              )}
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </RadixSelect.Viewport>
          </RadixSelect.Content>
        </RadixSelect.Portal>
      </RadixSelect.Root>
      {error && <span className="text-xs text-danger">{error}</span>}
    </div>
  );
}

function SelectItem({
  value,
  children,
  className,
}: {
  value: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <RadixSelect.Item
      value={value}
      className={cn(
        'relative flex cursor-pointer select-none items-center rounded-md px-3 py-2 text-sm text-neutral-900',
        'outline-none data-[highlighted]:bg-primary-50 data-[highlighted]:text-primary-700',
        'data-[state=checked]:font-medium',
        className,
      )}
    >
      <RadixSelect.ItemText>{children}</RadixSelect.ItemText>
    </RadixSelect.Item>
  );
}
