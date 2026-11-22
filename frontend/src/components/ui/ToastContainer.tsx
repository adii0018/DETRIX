import React from 'react';
import { useToastStore, ToastType } from '@/stores/useToastStore';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

const TOAST_ICONS: Record<ToastType, React.FC<{ className?: string }>> = {
  success: CheckCircle2,
  critical: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const TOAST_STYLES: Record<ToastType, string> = {
  success: 'border-success-green/40 bg-surface/95 text-success-green shadow-emerald-950/20',
  critical: 'border-critical-red/50 bg-surface/95 text-critical-red shadow-red-950/20',
  warning: 'border-warning-amber/40 bg-surface/95 text-warning-amber shadow-amber-950/20',
  info: 'border-neon-cyan/40 bg-surface/95 text-neon-cyan shadow-cyan-950/20',
};

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <aside
      aria-label="System Notifications"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none select-none"
    >
      {toasts.map((toast) => {
        const Icon = TOAST_ICONS[toast.type];
        const style = TOAST_STYLES[toast.type];

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto p-3.5 rounded-lg border backdrop-blur-md shadow-xl flex items-start gap-3 transition-all animate-in fade-in slide-in-from-bottom-2 ${style}`}
          >
            <Icon className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-mono font-bold text-text-main">
                {toast.title}
              </div>
              {toast.message && (
                <div className="text-[11px] font-sans text-text-muted mt-0.5 leading-snug">
                  {toast.message}
                </div>
              )}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-text-muted hover:text-text-main p-0.5 rounded transition-colors cursor-pointer"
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
