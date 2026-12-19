import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface AdaptiveModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  disableClose?: boolean;
  children: React.ReactNode;
}

/**
 * Automatically adapts between an ergonomic bottom-sheet drawer on mobile viewports (Android & iOS)
 * and a centered dialog on tablet/desktop viewports, respecting safe-area insets and keyboard Escape.
 */
export const AdaptiveModal: React.FC<AdaptiveModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'sm:max-w-lg',
  disableClose = false,
  children,
}) => {
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !disableClose) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [disableClose, onClose, open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/70 backdrop-blur-xs p-0 sm:p-4"
      onClick={() => {
        if (!disableClose) onClose();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${maxWidthClass} bg-white dark:bg-slate-900 border-t sm:border border-slate-200 dark:border-slate-800 rounded-t-2xl sm:rounded-xl shadow-2xl max-h-[90dvh] flex flex-col overflow-hidden transition-all duration-200`}
      >
        {/* Mobile grabber indicator */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0" aria-hidden="true">
          <span className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        {/* Sticky modal header */}
        <div className="px-5 sm:px-6 pt-3 sm:pt-5 pb-3.5 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 leading-snug">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{subtitle}</p>
            )}
          </div>
          {!disableClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="w-9 h-9 -mr-1.5 -mt-1 inline-flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Scrollable body respecting iOS/Android bottom home-bar safe area */}
        <div className="p-5 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6 overflow-y-auto overscroll-contain flex-1">
          {children}
        </div>
      </div>
    </div>
  );
};
