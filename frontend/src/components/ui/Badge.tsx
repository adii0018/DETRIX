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
    sm: 'px-2 py-0.5 text-[10px] gap-1',
    md: 'px-2.5 py-0.5 text-[11px] gap-1.5',
    lg: 'px-3 py-1 text-xs gap-2',
  }[size];

  const base = `inline-flex items-center rounded-md font-mono font-medium tracking-wide select-none border transition-colors ${sizeClasses}`;

  if (variant === 'entity' && entityType) {
    const config = ENTITY_TOKENS[entityType];
    return (
      <span
        className={cn(base, className)}
        style={{
          color: config.color,
          borderColor: `${config.color}35`,
          backgroundColor: `${config.color}0D`,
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
      bg: 'bg-stone-100 text-stone-700 border-stone-200/90',
      dotColor: 'bg-stone-400',
    },
    info: {
      bg: 'bg-blue-50 text-blue-700 border-blue-200/80',
      dotColor: 'bg-blue-500',
    },
    synthetic: {
      bg: 'bg-amber-50 text-amber-800 border-amber-300/80 border-dashed',
      dotColor: 'bg-amber-500 animate-pulse',
    },
    risk: {
      bg: 'bg-red-50 text-red-700 border-red-200',
      dotColor: 'bg-red-500 animate-pulse',
    },
    critical: {
      bg: 'bg-red-950 text-red-200 border-red-700 shadow-xs',
      dotColor: 'bg-red-400 animate-pulse',
    },
    success: {
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      dotColor: 'bg-emerald-500',
    },
    cleared: {
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      dotColor: 'bg-emerald-500',
    },
    warning: {
      bg: 'bg-amber-50 text-amber-800 border-amber-200',
      dotColor: 'bg-amber-500',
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
