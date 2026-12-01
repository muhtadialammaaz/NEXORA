import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'accent' | 'outline' | 'ghost' | 'danger' | 'secondary';
  size?: 'default' | 'sm' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({
  className,
  variant = 'primary',
  size = 'default',
  type = 'button',
  ...props
}) => {
  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary: 'bg-[#1B5E3F] text-white hover:bg-[#13462E] shadow-xs',
    accent: 'bg-[#E86A24] text-white hover:bg-[#CC5514] shadow-xs',
    secondary: 'bg-[#EEF5F0] text-[#1B5E3F] hover:bg-[#DFECE3] border border-[#C6DDD0]',
    outline: 'bg-white text-[#1A241E] border border-[#D4CEC2] hover:bg-[#F5F1E9]',
    ghost: 'bg-transparent text-[#1A241E] hover:bg-[#EFECE4]',
    danger: 'bg-[#B91C1C] text-white hover:bg-[#991B1B]',
  };
  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    default: 'min-h-[48px] px-4 py-2.5 text-base font-medium',
    sm: 'min-h-[44px] px-3 py-2 text-sm font-medium',
    lg: 'min-h-[52px] px-6 py-3 text-base font-semibold',
  };
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-center',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
};

export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div
    className={cn('min-w-0 rounded-2xl border border-[#E2DDD3] bg-white p-4 sm:p-5 shadow-xs', className)}
    {...props}
  />
);

export const Badge: React.FC<
  React.HTMLAttributes<HTMLSpanElement> & {
    tone?: 'green' | 'amber' | 'red' | 'blue' | 'gray' | 'orange';
  }
> = ({ className, tone = 'gray', ...props }) => {
  const tones = {
    green: 'bg-[#E6F4EC] text-[#14532D] border-[#BBE2CA]',
    amber: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
    red: 'bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]',
    blue: 'bg-[#E0F2FE] text-[#075985] border-[#BAE6FD]',
    orange: 'bg-[#FFEDD5] text-[#9A3412] border-[#FED7AA]',
    gray: 'bg-[#F3F1EC] text-[#3F4842] border-[#E2DDD3]',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-5',
        tones[tone],
        className
      )}
      {...props}
    />
  );
};

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({ className, ...props }) => (
  <input
    className={cn(
      'w-full min-h-[48px] rounded-xl border border-[#D4CEC2] bg-white px-3.5 py-2 text-base text-[#1A241E] placeholder:text-[#6B756F] focus:border-[#1B5E3F]',
      className
    )}
    {...props}
  />
);

export const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({ className, ...props }) => (
  <textarea
    className={cn(
      'w-full rounded-xl border border-[#D4CEC2] bg-white px-3.5 py-2.5 text-base text-[#1A241E] placeholder:text-[#6B756F] focus:border-[#1B5E3F]',
      className
    )}
    {...props}
  />
);

export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = ({ className, ...props }) => (
  <select
    className={cn(
      'w-full min-h-[48px] rounded-xl border border-[#D4CEC2] bg-white px-3 py-2 text-base text-[#1A241E] focus:border-[#1B5E3F]',
      className
    )}
    {...props}
  />
);

export const Switch: React.FC<{
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  ariaLabel: string;
}> = ({ checked, onCheckedChange, ariaLabel }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    onClick={() => onCheckedChange(!checked)}
    className={cn(
      'relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors',
      checked ? 'bg-[#1B5E3F]' : 'bg-[#CBC4B7]'
    )}
  >
    <span
      className={cn(
        'inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform',
        checked ? 'translate-x-5' : 'translate-x-0.5'
      )}
    />
  </button>
);

export const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('animate-pulse rounded-xl bg-[#EAE5DB]', className)} />
);
