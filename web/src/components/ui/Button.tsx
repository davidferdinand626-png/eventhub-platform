import React from 'react';
import { cn } from '../../lib/utils';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  fullWidth?: boolean;
  onClick?: any;
  disabled?: boolean;
  className?: string;
}

export const Button = ({
  label,
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  className,
  ...props
}: ButtonProps) => {
  const variants = {
    primary: 'bg-brand-accent text-black hover:opacity-90 shadow-accent-lift',
    secondary: 'bg-transparent border border-brand-border text-brand-text-primary hover:bg-brand-surface',
    ghost: 'bg-transparent text-brand-accent hover:bg-brand-accent-dim',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-6 py-3 text-[14px]',
    lg: 'px-8 py-4 text-[16px]',
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-[14px] font-black uppercase tracking-tight transition-all active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none',
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-5 h-5 animate-spin" />
      ) : (
        label
      )}
    </button>
  );
};
