import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastInput {
  type?: ToastType;
  title?: string;
  message: string;
  duration?: number;
}

interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  message: string;
  duration: number;
}

interface ToastContextValue {
  showToast: (input: ToastInput) => string;
  dismissToast: (id: string) => void;
  toast: {
    success: (message: string, title?: string, duration?: number) => string;
    error: (message: string, title?: string, duration?: number) => string;
    warning: (message: string, title?: string, duration?: number) => string;
    info: (message: string, title?: string, duration?: number) => string;
  };
}

const TOAST_THEME: Record<
  ToastType,
  { bar: string; accent: string; badge: string; defaultTitle: string }
> = {
  success: {
    bar: '#c97a16',
    accent: '#f6bd58',
    badge: '✔',
    defaultTitle: 'SUCCESS',
  },
  error: {
    bar: '#a83224',
    accent: '#ff8a7a',
    badge: '!',
    defaultTitle: 'ERROR',
  },
  warning: {
    bar: '#d48f12',
    accent: '#ffe07d',
    badge: '!',
    defaultTitle: 'NOTICE',
  },
  info: {
    bar: '#3e5c76',
    accent: '#9bc4e2',
    badge: 'i',
    defaultTitle: 'INFO',
  },
};

const ToastContext = createContext<ToastContextValue | null>(null);

function RetroToastCard({
  item,
  onDismiss,
}: {
  item: ToastItem;
  onDismiss: (id: string) => void;
}) {
  const theme = TOAST_THEME[item.type];
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || item.duration <= 0) return;
    timerRef.current = setTimeout(() => {
      onDismiss(item.id);
    }, item.duration);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [item.id, item.duration, paused, onDismiss]);

  return (
    <motion.div
      layout
      role={item.type === 'error' ? 'alert' : 'status'}
      initial={{ opacity: 0, x: 42, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 42, scale: 0.96 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="pointer-events-auto relative w-full overflow-hidden border-4 border-black bg-[#2b1c12] text-[#f5e9d6] shadow-[inset_3px_3px_0_#6e4a2e,inset_-3px_-3px_0_#160d07,0_8px_0_rgba(0,0,0,0.65)]"
    >
      <div
        className="h-2.5 w-full border-b-[3px] border-black"
        style={{ backgroundColor: theme.bar }}
      />
      <div className="flex items-start gap-3 p-3.5 sm:p-4">
        <span
          aria-hidden="true"
          className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center border-2 border-black bg-[#160e08] font-['Press_Start_2P',monospace] text-[11px] shadow-[inset_2px_2px_0_#523622]"
          style={{ color: theme.accent }}
        >
          {theme.badge}
        </span>

        <div className="min-w-0 flex-1">
          <p
            className="font-['Press_Start_2P',monospace] text-[10px] uppercase leading-snug tracking-wide [text-shadow:2px_2px_0_#000] sm:text-[11px]"
            style={{ color: theme.accent }}
          >
            {item.title}
          </p>
          <p className="mt-1 break-words font-['VT323',monospace] text-[21px] leading-tight text-[#eaeaea]">
            {item.message}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onDismiss(item.id)}
          aria-label="Dismiss notification"
          className="ww-btn ww-btn-wood ww-btn-compact shrink-0 px-2.5 py-1 text-[11px]"
        >
          X
        </button>
      </div>

      {item.duration > 0 && (
        <div className="h-1.5 w-full border-t-2 border-black bg-[#140b06]">
          <motion.div
            key={`${item.id}-${paused ? 'p' : 'r'}`}
            className="h-full"
            style={{ backgroundColor: theme.accent }}
            initial={{ width: '100%' }}
            animate={paused ? undefined : { width: '0%' }}
            transition={{ duration: item.duration / 1000, ease: 'linear' }}
          />
        </div>
      )}
    </motion.div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const seqRef = useRef(0);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ type = 'info', title, message, duration = 4800 }: ToastInput): string => {
      const id = `mc-toast-${Date.now()}-${++seqRef.current}`;
      const cleanTitle = (title || TOAST_THEME[type].defaultTitle).trim();
      setToasts((prev) => [
        ...prev.slice(-3),
        { id, type, title: cleanTitle, message, duration },
      ]);
      return id;
    },
    []
  );

  const value = useMemo<ToastContextValue>(
    () => ({
      showToast,
      dismissToast,
      toast: {
        success: (message, title, duration) =>
          showToast({ type: 'success', title, message, duration }),
        error: (message, title, duration) =>
          showToast({ type: 'error', title, message, duration }),
        warning: (message, title, duration) =>
          showToast({ type: 'warning', title, message, duration }),
        info: (message, title, duration) =>
          showToast({ type: 'info', title, message, duration }),
      },
    }),
    [showToast, dismissToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <MotionConfig reducedMotion="user">
        <div
          aria-live="polite"
          aria-label="Notifications"
          className="pointer-events-none fixed bottom-4 right-3 left-3 z-[260] flex flex-col-reverse gap-3 sm:bottom-5 sm:left-auto sm:right-5 sm:w-full sm:max-w-md"
        >
          <AnimatePresence initial={false}>
            {toasts.map((item) => (
              <RetroToastCard key={item.id} item={item} onDismiss={dismissToast} />
            ))}
          </AnimatePresence>
        </div>
      </MotionConfig>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
