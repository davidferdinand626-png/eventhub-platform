import React, { useState } from 'react';
import { cn } from '../../lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement> {
  label: string;
  error?: string;
  prefix?: string;
  multiline?: boolean;
  value?: any;
  onChange?: (e: any) => void;
  placeholder?: string;
  type?: string;
  className?: string;
  maxLength?: number;
}

export const Input = ({ label, error, prefix, multiline, className, ...props }: InputProps) => {
  const [isFocused, setIsFocused] = useState(false);

  const InputTag = multiline ? ('textarea' as any) : 'input';

  return (
    <div className={cn('flex flex-col gap-1 w-full mb-4', className)}>
      <label className="text-[12px] font-medium text-brand-text-secondary ml-1">
        {label}
      </label>
      <div
        className={cn(
          'flex items-center bg-brand-surface border border-brand-border rounded-xl px-4 transition-all',
          isFocused && 'border-brand-accent',
          error && 'border-brand-danger'
        )}
      >
        {prefix && (
          <span className="text-[13px] font-semibold text-brand-text-primary mr-2">
            {prefix}
          </span>
        )}
        <InputTag
          className={cn(
            'flex-1 bg-transparent py-3 text-[13px] text-brand-text-primary placeholder:text-brand-text-muted outline-none w-full',
            multiline && 'min-h-[100px] resize-none'
          )}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />
      </div>
      {error && <span className="text-[11px] text-brand-danger mt-1 ml-1">{error}</span>}
    </div>
  );
};
