import React from 'react';
import { cn } from '@/lib/utils';
import { EntityType, ENTITY_TOKENS } from '@/styles/tokens';

export type BadgeVariant =
  | 'default'
  | 'synthetic'
  | 'risk'
  | 'critical'
  | 'success'
  | 'cleared'
  | 'warning'
  | 'info'
  | 'entity';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: 'sm' | 'md' | 'lg';
  entityType?: EntityType;
  dot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  className,
  variant = 'default',
  size = 'md',
  entityType,
  dot = false,
  ...props
}) => {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[9px] gap-1',
    md: 'px-2.5 py-1 text-[11px] gap-1.5',
    lg: 'px-3 py-1.5 text-xs gap-2',
  }[size];

  const base = `inline-flex items-center rounded-md font-mono font-bold uppercase tracking-wider select-none border transition-all duration-150 ${sizeClasses}`;

  if (variant === 'entity' && entityType) {
    const config = ENTITY_TOKENS[entityType];
    return (
      <span
        className={cn(base, 'border-[#121110]/20 shadow-[1px_1px_0px_rgba(18,17,16,0.15)]', className)}
        style={{
          color: config.color,
          borderColor: `${config.color}55`,
          backgroundColor: `${config.color}14`,
        }}
        {...props}
      >
        <span
          className="w-1.5 h-1.5 rounded-full flex-shrink-0"
          style={{ backgroundColor: config.color }}
          aria-hidden="true"
        />
        {children || config.label}
      </span>
    );
  }

  const variants: Record<Exclude<BadgeVariant, 'entity'>, { bg: string; dotColor?: string }> = {
    default: {
      bg: 'bg-[#FAF7F0] text-text-main border-[#121110]/30 shadow-[1px_1px_0px_#121110]',
      dotColor: 'bg-text-muted',
    },
    info: {
      bg: 'bg-[#EBF3FF] text-[#1E40AF] border-[#93C5FD] shadow-[1px_1px_0px_#93C5FD]',
      dotColor: 'bg-[#2563EB]',
    },
    synthetic: {
      bg: 'bg-[#FFFBEB] text-[#92400E] border-[#FCD34D] border-dashed shadow-[1px_1px_0px_#D97706]',
      dotColor: 'bg-[#F59E0B] animate-pulse',
    },
    risk: {
      bg: 'bg-[#FEF2F2] text-[#991B1B] border-[#FCA5A5] shadow-[1px_1px_0px_#EF4444]',
      dotColor: 'bg-[#DC2626] animate-ping',
    },
    critical: {
      bg: 'bg-[#450A0A] text-[#FEE2E2] border-[#DC2626] shadow-[2px_2px_0px_#DC2626]',
      dotColor: 'bg-[#EF4444] animate-pulse',
    },
    success: {
      bg: 'bg-[#F0FDF4] text-[#166534] border-[#86EFAC] shadow-[1px_1px_0px_#22C55E]',
      dotColor: 'bg-[#16A34A]',
    },
    cleared: {
      bg: 'bg-[#ECFDF5] text-[#065F46] border-[#6EE7B7] shadow-[1px_1px_0px_#10B981]',
      dotColor: 'bg-[#059669]',
    },
    warning: {
      bg: 'bg-[#FFFBEB] text-[#92400E] border-[#FCD34D] shadow-[1px_1px_0px_#D97706]',
      dotColor: 'bg-[#D97706]',
    },
  };

  const currentVariant = variant !== 'entity' ? variants[variant] : variants.default;

  return (
    <span className={cn(base, currentVariant.bg, className)} {...props}>
      {(dot || variant === 'risk' || variant === 'critical' || variant === 'synthetic') && (
        <span
          className={cn(
            'w-1.5 h-1.5 rounded-full flex-shrink-0',
            currentVariant.dotColor
          )}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
};
