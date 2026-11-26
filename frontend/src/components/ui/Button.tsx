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
      'group relative inline-flex items-center justify-center font-mono font-semibold tracking-wide select-none cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:pointer-events-none transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-cyan focus-visible:ring-offset-2';

    const variants = {
      primary:
        'bg-neon-cyan text-white border border-[#E03A0F] shadow-[0_1px_2px_rgba(255,74,28,0.2),0_2px_6px_rgba(255,74,28,0.15)] hover:bg-[#E83C0F] hover:shadow-[0_4px_12px_rgba(255,74,28,0.25)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.985]',
      secondary:
        'bg-white text-text-main border border-stone-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:bg-stone-50 hover:border-stone-300 hover:shadow-xs hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.985]',
      outline:
        'bg-transparent text-text-main border border-stone-300 hover:bg-stone-100/60 hover:border-stone-400 active:scale-[0.985]',
      danger:
        'bg-[#DC2626] text-white border border-[#B91C1C] shadow-[0_1px_2px_rgba(220,38,38,0.2)] hover:bg-[#B91C1C] hover:shadow-[0_4px_12px_rgba(220,38,38,0.25)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.985]',
      ghost:
        'bg-transparent text-text-muted hover:text-text-main hover:bg-stone-100/70 active:scale-[0.985]',
      cyber:
        'bg-[#121110] text-[#FAF7F0] border border-[#2D2A26] shadow-sm hover:bg-[#1C1A17] hover:border-[#FF4A1C]/60 hover:shadow-[0_0_12px_rgba(255,74,28,0.2)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.985]',
    };

    const sizes = {
      sm: 'px-3 py-1.5 text-[11px] gap-1.5 rounded-lg',
      md: 'px-4 py-2 text-xs gap-2 rounded-lg',
      lg: 'px-6 py-2.5 text-sm gap-2.5 rounded-xl',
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
