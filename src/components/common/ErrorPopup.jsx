import React, { useEffect, useRef } from 'react';
import { AlertCircle, X, RefreshCw } from 'lucide-react';

export default function ErrorPopup({ title, message, isCritical, isRetrying, onRetry, onClose }) {
  const containerRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    // Escape key handler for non-critical errors
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isCritical) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    // Auto-focus Close button for keyboard accessibility
    if (closeBtnRef.current) {
      closeBtnRef.current.focus();
    }

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCritical, onClose]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs animate-in fade-in duration-200">
      {/* Modal Dialog */}
      <div
        ref={containerRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="err-title"
        aria-describedby="err-desc"
        className="bg-white w-full max-w-sm rounded-2xl shadow-2xl border border-rose-100 overflow-hidden transform animate-in zoom-in-95 duration-200 flex flex-col"
      >
        {/* Header/Banner Accent */}
        <div className="bg-rose-50 px-6 py-4 flex items-center gap-3 border-b border-rose-100/60">
          <div className="w-9 h-9 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 shrink-0">
            <AlertCircle size={20} />
          </div>
          <div>
            <h3 id="err-title" className="text-sm font-bold text-slate-900">
              {title || 'Something Went Wrong'}
            </h3>
          </div>
          {!isCritical && (
            <button
              onClick={onClose}
              className="ml-auto p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Close error popup"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Body Content */}
        <div className="p-6">
          <p id="err-desc" className="text-xs text-slate-600 leading-relaxed font-semibold">
            {message || 'An unexpected error occurred.'}
          </p>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2.5">
          {onRetry && (
            <button
              onClick={onRetry}
              disabled={isRetrying}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-all flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isRetrying ? (
                <>
                  <RefreshCw size={13} className="animate-spin" />
                  Retrying...
                </>
              ) : (
                'Retry'
              )}
            </button>
          )}
          <button
            ref={closeBtnRef}
            onClick={onClose}
            className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold text-xs rounded-xl cursor-pointer transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
