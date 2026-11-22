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
  size?: 'sm' | 'md';
  entityType?: EntityType;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  className,
  variant = 'default',
  size = 'md',
  entityType,
  ...props
}) => {
  const sizeClasses = size === 'sm' ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-xs';
  const base = `inline-flex items-center rounded-md font-mono font-bold uppercase tracking-wider select-none ${sizeClasses}`;

  if (variant === 'entity' && entityType) {
    const config = ENTITY_TOKENS[entityType];
    return (
      <span
        className={cn(base, 'border', className)}
        style={{
          color: config.color,
          borderColor: `${config.color}50`,
          backgroundColor: `${config.color}15`,
        }}
        {...props}
      >
        {children || config.label}
      </span>
    );
  }

  const variants: Record<Exclude<BadgeVariant, 'entity'>, string> = {
    default: 'bg-[#F4EFE6] text-[#5C554B] border border-[#E8E2D5]',
    info: 'bg-emerald-50 text-[#059669] border border-emerald-200',
    synthetic: 'bg-amber-50 text-amber-800 border border-amber-200',
    risk: 'bg-red-50 text-red-700 border border-red-200',
    critical: 'bg-red-50 text-red-700 border border-red-200',
    success: 'bg-emerald-50 text-[#059669] border border-emerald-200',
    cleared: 'bg-emerald-50 text-[#059669] border border-emerald-200',
    warning: 'bg-amber-50 text-amber-800 border border-amber-200',
  };

  const styleClass = variant !== 'entity' ? variants[variant] : variants.default;

  return (
    <span className={cn(base, styleClass, className)} {...props}>
      {children}
    </span>
  );
};
