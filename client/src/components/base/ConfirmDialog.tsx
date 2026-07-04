import type { ReactNode } from 'react';
import { AlertDialog } from 'radix-ui';
import { cn } from '../../lib/cn';

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  /** Style the confirm action as destructive (red). */
  destructive?: boolean;
  /** Disables the confirm button and shows a pending label. */
  loading?: boolean;
}

/**
 * Confirmation prompt built on Radix `AlertDialog` — an alert-role modal with a
 * cancel/confirm pair. Controlled via `open`/`onOpenChange`; the caller runs the
 * action in `onConfirm` (and closes the dialog when it settles).
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  destructive = false,
  loading = false,
}: ConfirmDialogProps) {
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-40 bg-neutral-900/40 backdrop-blur-sm" />
        <AlertDialog.Content
          className={cn(
            'fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2',
            'rounded-card border border-neutral-200 bg-white p-6 shadow-lg focus:outline-none',
          )}
        >
          <AlertDialog.Title className="text-lg font-semibold text-neutral-900">
            {title}
          </AlertDialog.Title>
          {description && (
            <AlertDialog.Description className="mt-1 text-sm text-neutral-500">
              {description}
            </AlertDialog.Description>
          )}
          <div className="mt-6 flex justify-end gap-3">
            <AlertDialog.Cancel
              className={cn(
                'inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-medium',
                'bg-neutral-100 text-neutral-900 hover:bg-neutral-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400',
              )}
            >
              {cancelLabel}
            </AlertDialog.Cancel>
            {/* Not AlertDialog.Action: it always closes; we let the caller close
                once the async action resolves so the pending state can show. */}
            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className={cn(
                'inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-medium text-white',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
                destructive
                  ? 'bg-danger hover:opacity-90 focus-visible:ring-danger'
                  : 'bg-primary-500 hover:bg-primary-600 focus-visible:ring-primary-400',
              )}
            >
              {loading ? 'Working…' : confirmLabel}
            </button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
