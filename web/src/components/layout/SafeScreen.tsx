import React from 'react';
import { cn } from '../../lib/utils';

export const SafeScreen = ({ children, className }: { children: React.ReactNode; className?: string }) => {
  return (
    <div className={cn('min-h-screen bg-brand-background pb-24 md:pb-20 flex flex-col', className)}>
      {children}
    </div>
  );
};
