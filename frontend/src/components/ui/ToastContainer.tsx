import React from 'react';
import { useToastStore, ToastType } from '@/stores/useToastStore';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

const TOAST_ICONS: Record<ToastType, React.FC<{ className?: string }>> = {
  success: CheckCircle2,
  critical: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const TOAST_VARIANTS: Record<ToastType, { accent: string; iconColor: string; bg: string; border: string }> = {
  success: {
    accent: 'bg-emerald-500',
    iconColor: 'text-emerald-600',
    bg: 'bg-white',
    border: 'border-emerald-200/90',
  },
  critical: {
    accent: 'bg-red-500',
    iconColor: 'text-red-600',
    bg: 'bg-white',
    border: 'border-red-200/90',
  },
  warning: {
    accent: 'bg-amber-500',
    iconColor: 'text-amber-600',
    bg: 'bg-white',
    border: 'border-amber-200/90',
  },
  info: {
    accent: 'bg-blue-500',
    iconColor: 'text-blue-600',
    bg: 'bg-white',
    border: 'border-blue-200/90',
  },
};

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <aside
      aria-label="System Notifications"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none select-none"
    >
      {toasts.map((toast) => {
        const Icon = TOAST_ICONS[toast.type];
        const conf = TOAST_VARIANTS[toast.type];

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto relative overflow-hidden p-3.5 rounded-xl border ${conf.border} ${conf.bg} text-text-main shadow-[0_10px_30px_-5px_rgba(0,0,0,0.1),0_1px_3px_rgba(0,0,0,0.05)] flex items-start gap-3 transition-all animate-in fade-in slide-in-from-bottom-2 duration-200`}
          >
            {/* Visual Indicator Strip */}
            <div
              className={`absolute top-0 left-0 bottom-0 w-1 ${conf.accent}`}
              aria-hidden="true"
            />

            <Icon className={`w-4 h-4 flex-shrink-0 mt-0.5 ml-1 ${conf.iconColor}`} aria-hidden="true" />

            <div className="flex-1 min-w-0 pr-1">
              <div className="text-xs font-mono font-semibold tracking-tight text-text-main flex items-center justify-between">
                <span>{toast.title}</span>
                <span className="text-[9px] uppercase text-text-muted tracking-wider font-medium">
                  SYS
                </span>
              </div>
              {toast.message && (
                <div className="text-[11px] font-sans text-stone-600 mt-1 leading-snug">
                  {toast.message}
                </div>
              )}
            </div>

            <button
              onClick={() => removeToast(toast.id)}
              className="text-stone-400 hover:text-stone-700 p-1 hover:bg-stone-100 rounded-md transition-colors cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </aside>
  );
};
