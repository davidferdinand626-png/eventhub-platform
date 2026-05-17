import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';

interface RightNowBadgeProps {
  count: number;
  onPress?: () => void;
  className?: string;
}

export const RightNowBadge = ({ count, onPress, className }: RightNowBadgeProps) => {
  if (count === 0) return null;

  return (
    <button
      onClick={onPress}
      className={cn(
        'flex items-center justify-between w-[calc(100%-48px)] mx-6 bg-brand-live-dim/40 border border-brand-live-border rounded-xl px-4 py-3 mb-6 transition-all active:scale-[0.98] hover:bg-brand-live-dim backdrop-blur-md shadow-[0_4px_15px_rgba(255,77,77,0.1)]',
        className
      )}
    >
      <div className="flex items-center gap-3">
        <motion.div
          animate={{ opacity: [1, 0.5, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="w-2.5 h-2.5 rounded-full bg-brand-live shadow-[0_0_10px_#ff4d4d]"
        />
        <span className="text-[11px] font-black uppercase text-brand-live tracking-[0.1em]">Live Right Now</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-bold text-brand-text-secondary uppercase tracking-tighter">
          {count} EVENTS NEARBY
        </span>
      </div>
    </button>
  );
};
