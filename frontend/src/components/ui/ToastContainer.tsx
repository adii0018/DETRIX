import React from 'react';
import { useToastStore, ToastType } from '@/stores/useToastStore';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

const TOAST_ICONS: Record<ToastType, React.FC<{ className?: string }>> = {
  success: CheckCircle2,
  critical: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const TOAST_VARIANTS: Record<ToastType, { accent: string; iconColor: string; bg: string }> = {
  success: {
    accent: 'bg-[#16A34A]',
    iconColor: 'text-[#16A34A]',
    bg: 'bg-[#F0FDF4]',
  },
  critical: {
    accent: 'bg-[#DC2626]',
    iconColor: 'text-[#DC2626]',
    bg: 'bg-[#FEF2F2]',
  },
  warning: {
    accent: 'bg-[#D97706]',
    iconColor: 'text-[#D97706]',
    bg: 'bg-[#FFFBEB]',
  },
  info: {
    accent: 'bg-[#2563EB]',
    iconColor: 'text-[#2563EB]',
    bg: 'bg-[#EFF6FF]',
  },
};

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <aside
      aria-label="System Notifications"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none select-none"
    >
      {toasts.map((toast) => {
        const Icon = TOAST_ICONS[toast.type];
        const conf = TOAST_VARIANTS[toast.type];

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto relative overflow-hidden p-4 rounded-xl border-1.5 border-[#121110] ${conf.bg} text-text-main shadow-[4px_4px_0px_#121110] flex items-start gap-3 transition-all animate-in fade-in slide-in-from-bottom-3 duration-200`}
          >
            {/* Visual Indicator Strip */}
            <div
              className={`absolute top-0 left-0 bottom-0 w-1.5 ${conf.accent}`}
              aria-hidden="true"
            />

            <Icon className={`w-4 h-4 flex-shrink-0 mt-0.5 ml-1 ${conf.iconColor}`} aria-hidden="true" />

            <div className="flex-1 min-w-0 pr-1">
              <div className="text-xs font-mono font-bold tracking-tight text-text-main flex items-center justify-between">
                <span>{toast.title}</span>
                <span className="text-[9px] uppercase text-text-muted/60 tracking-widest">
                  SYS.NOTIF
                </span>
              </div>
              {toast.message && (
                <div className="text-[11px] font-sans text-text-muted mt-1 leading-snug">
                  {toast.message}
                </div>
              )}
            </div>

            <button
              onClick={() => removeToast(toast.id)}
              className="text-text-muted hover:text-text-main p-1 hover:bg-[#121110]/5 rounded transition-colors cursor-pointer"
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
