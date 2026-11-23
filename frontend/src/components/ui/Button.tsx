import React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'cyber';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  glow?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className,
      variant = 'primary',
      size = 'md',
      disabled,
      isLoading,
      glow = false,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'group relative inline-flex items-center justify-center font-mono font-bold uppercase tracking-wider select-none cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:pointer-events-none transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-cyan focus-visible:ring-offset-2';

    const variants = {
      primary:
        'bg-neon-cyan text-white border-1.5 border-[#121110] shadow-[3px_3px_0px_#121110] hover:shadow-[5px_5px_0px_#121110] hover:-translate-x-[1px] hover:-translate-y-[1px] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_#121110]',
      secondary:
        'bg-[#FAF7F0] text-text-main border-1.5 border-[#121110] shadow-[3px_3px_0px_#121110] hover:border-neon-cyan hover:bg-[#F3EFE6] hover:shadow-[5px_5px_0px_#FF4A1C] hover:-translate-x-[1px] hover:-translate-y-[1px] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_#121110]',
      outline:
        'bg-transparent text-text-main border-1.5 border-[#121110] hover:bg-neon-cyan/10 hover:border-neon-cyan hover:text-neon-cyan active:scale-[0.98]',
      danger:
        'bg-critical-red text-white border-1.5 border-[#121110] shadow-[3px_3px_0px_#121110] hover:bg-red-700 hover:shadow-[5px_5px_0px_#121110] hover:-translate-x-[1px] hover:-translate-y-[1px] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_#121110]',
      ghost:
        'bg-transparent text-text-muted hover:text-text-main hover:bg-surface-light/80 hover:shadow-2xs active:scale-[0.98]',
      cyber:
        'bg-[#121110] text-[#FAF7F0] border-1.5 border-neon-cyan shadow-[3px_3px_0px_#FF4A1C] hover:bg-[#1C1A17] hover:shadow-[5px_5px_0px_#FF4A1C] hover:-translate-x-[1px] hover:-translate-y-[1px] active:translate-x-[2px] active:translate-y-[2px]',
    };

    const sizes = {
      sm: 'px-3 py-1.5 text-[11px] gap-1.5 rounded-md',
      md: 'px-5 py-2.5 text-xs gap-2 rounded-lg',
      lg: 'px-7 py-3.5 text-sm gap-2.5 rounded-xl',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          baseStyles,
          variants[variant],
          sizes[size],
          glow && 'ring-2 ring-neon-cyan/40 shadow-[0_0_15px_rgba(255,74,28,0.35)]',
          className
        )}
        {...props}
      >
        {isLoading && (
          <svg
            className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
