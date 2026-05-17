import React from 'react';
import { cn } from '../../lib/utils';

const CATEGORIES = ['All', 'Nightlife', 'Music', 'Food', 'Art', 'Sports', 'Campus', 'Outdoor', 'Tech'];

interface CategoryPillsProps {
  selected: string;
  onChange: (category: string) => void;
  className?: string;
}

export const CategoryPills = ({ selected, onChange, className }: CategoryPillsProps) => {
  return (
    <div className={cn('flex overflow-x-auto no-scrollbar gap-2 px-4 py-4', className)}>
      {CATEGORIES.map((cat) => {
        const isActive = selected === cat;
        return (
          <button
            key={cat}
            onClick={() => onChange(cat)}
            className={cn(
              'shrink-0 px-5 py-2 rounded-full border text-[11px] transition-all whitespace-nowrap uppercase tracking-wider',
              isActive 
                ? 'bg-brand-accent border-brand-accent text-black font-black shadow-accent-glow' 
                : 'bg-transparent border-brand-border text-brand-text-secondary hover:text-brand-text-primary hover:border-brand-text-muted'
            )}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
};
