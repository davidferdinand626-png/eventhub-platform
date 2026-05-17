import React from 'react';
import { cn } from '../../lib/utils';
import { motion } from 'motion/react';

interface BadgeProps {
  label: string;
  variant?: 'live' | 'upcoming' | 'saved' | 'free' | 'category';
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge = ({ label, variant = 'category', size = 'sm', className }: BadgeProps) => {
  const variants = {
    live: 'bg-brand-live-dim/40 text-brand-live border-brand-live-border shadow-[0_0_10px_rgba(255,77,77,0.2)]',
    upcoming: 'bg-brand-accent-dim/40 text-brand-accent border-brand-accent-border shadow-accent-glow',
    saved: 'bg-brand-accent text-black border-transparent',
    free: 'bg-brand-accent/20 text-brand-accent border-brand-accent-border',
    category: 'bg-brand-surface border-brand-border text-brand-text-secondary',
  };

  const sizes = {
    sm: 'px-2 py-1 text-[8px]',
    md: 'px-3 py-1.5 text-[10px]',
  };

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-lg border font-black uppercase tracking-[0.1em]',
        variants[variant],
        sizes[size],
        className
      )}
    >
      {variant === 'live' && (
        <motion.div
          animate={{ opacity: [1, 0.4, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="w-1.5 h-1.5 rounded-full bg-brand-live mr-1.5 shadow-[0_0_5px_#ff4d4d]"
        />
      )}
      {label}
    </div>
  );
};
