import { useEffect, useId, type ReactNode } from 'react';
import { CloseIcon } from './beneficiaryIcons';

interface ModalProps {
  open: boolean;
  title: string;
  /** Optional line under the title. */
  description?: string;
  /** Shown left of the title. */
  icon?: ReactNode;
  onClose: () => void;
  /** While true, Escape, the backdrop and the close button do nothing (e.g. while saving). */
  busy?: boolean;
  /** max-w-md for confirmations, max-w-2xl for forms. */
  size?: 'md' | '2xl';
  children: ReactNode;
}

/** A centred dialog over a dimmed page, in the app's card style. */
export function Modal({
  open,
  title,
  description,
  icon,
  onClose,
  busy = false,
  size = '2xl',
  children,
}: ModalProps) {
  const titleId = useId();
  const descriptionId = useId();

  // Close on Escape.
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, busy, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 sm:items-center"
      // Clicking the dimmed area (not the dialog itself) closes it.
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        className={`w-full ${size === 'md' ? 'max-w-md' : 'max-w-2xl'} overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl`}
      >
        <div className="flex items-start gap-3 border-b border-slate-200 px-5 py-4">
          {icon}
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-lg font-bold">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="text-sm text-slate-500">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            disabled={busy}
            className="-mr-1 rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <CloseIcon className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
