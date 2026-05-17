import React from 'react';
import { cn } from '../../lib/utils';

interface AvatarProps {
  uri?: string | null;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showBorder?: boolean;
  className?: string;
}

const sizes = {
  xs: 'w-6 h-6',
  sm: 'w-8 h-8',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
  xl: 'w-20 h-20',
};

export const Avatar = ({ uri, name, size = 'md', showBorder = false, className }: AvatarProps) => {
  const initials = name.charAt(0).toUpperCase();
  
  // Deterministic background color
  const colorsList = ['bg-purple-500/20', 'bg-blue-500/20', 'bg-brand-accent/20', 'bg-green-500/20', 'bg-yellow-500/20'];
  const charCode = name.charCodeAt(0) || 0;
  const bgColor = colorsList[charCode % colorsList.length];

  return (
    <div
      className={cn(
        'relative flex items-center justify-center shrink-0 overflow-hidden rounded-full transition-all',
        sizes[size],
        showBorder && 'ring-2 ring-brand-accent ring-offset-2 ring-offset-brand-background',
        !uri && bgColor,
        className
      )}
    >
      {uri ? (
        <img src={uri} alt={name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
      ) : (
        <span className={cn('font-bold text-brand-text-primary', size === 'xl' ? 'text-2xl' : 'text-sm')}>
          {initials}
        </span>
      )}
    </div>
  );
};
