import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface AlertModalProps {
  isOpen: boolean;
  title?: string;
  message?: string;
  type?: 'info' | 'success' | 'error' | 'warning';
  confirmText?: string;
  cancelText?: string | null;
  onConfirm?: (() => void) | null;
  onCancel?: (() => void) | null;
  onClose?: () => void;
}

const MODAL_THEME = {
  success: {
    bar: '#c97a16',
    accent: '#f6bd58',
    btnVariant: 'ww-btn-green',
    badge: 'OK',
  },
  error: {
    bar: '#a83224',
    accent: '#ff8a7a',
    btnVariant: 'ww-btn-red',
    badge: '!',
  },
  warning: {
    bar: '#d48f12',
    accent: '#ffe07d',
    btnVariant: 'ww-btn-gold',
    badge: '!',
  },
  info: {
    bar: '#3e5c76',
    accent: '#9bc4e2',
    btnVariant: 'ww-btn-blue',
    badge: 'i',
  },
};

export default function AlertModal({
  isOpen,
  title = 'Notice',
  message = '',
  type = 'info',
  confirmText = 'OK',
  cancelText = null,
  onConfirm = null,
  onCancel = null,
  onClose,
}: AlertModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onCancel?.();
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onCancel, onClose]);

  const theme = MODAL_THEME[type] || MODAL_THEME.info;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => onClose?.()}
        >
          <motion.div
            className="relative w-full max-w-md border-4 border-black bg-[#2b1c12] text-[#f5e9d6] shadow-[inset_4px_4px_0_#6e4a2e,inset_-4px_-4px_0_#160d07,0_12px_0_rgba(0,0,0,0.65)]"
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="mc-modal-title"
          >
            <div
              className="h-3.5 w-full border-b-4 border-black"
              style={{ backgroundColor: theme.bar }}
            />
            <div className="p-5 sm:p-6">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center border-[3px] border-black bg-[#160e08] font-['Press_Start_2P',monospace] text-xs shadow-[inset_2px_2px_0_#523622]"
                    style={{ color: theme.accent }}
                    aria-hidden="true"
                  >
                    {theme.badge}
                  </span>
                  <h2
                    id="mc-modal-title"
                    className="font-['Press_Start_2P',monospace] text-xs leading-relaxed text-white [text-shadow:2px_2px_0_#000] sm:text-sm"
                  >
                    {title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onClose?.()}
                  className="ww-btn ww-btn-red ww-btn-compact px-2.5 py-1 text-xs"
                  aria-label="Close modal"
                >
                  X
                </button>
              </div>

              <p className="mb-6 whitespace-pre-line font-['VT323',monospace] text-[22px] leading-snug text-[#dcdcdc]">
                {message}
              </p>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                {cancelText && (
                  <button
                    type="button"
                    onClick={() => {
                      onCancel?.();
                      onClose?.();
                    }}
                    className="ww-btn ww-btn-wood px-5 py-2.5 text-xs"
                  >
                    {cancelText}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onConfirm?.();
                    onClose?.();
                  }}
                  className={`ww-btn ${theme.btnVariant} px-6 py-2.5 text-xs`}
                >
                  {confirmText}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
