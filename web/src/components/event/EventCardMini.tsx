import React from 'react';
import { cn } from '../../lib/utils';

interface EventCardMiniProps {
  event: any;
  onPress: () => void;
  className?: string;
  key?: string | number;
}

export const EventCardMini = ({ event, onPress, className }: EventCardMiniProps) => {
  return (
    <div
      onClick={onPress}
      className={cn(
        'flex h-[76px] bg-brand-surface-elevated border border-brand-border rounded-xl p-2 mb-2 cursor-pointer transition-transform active:scale-[0.98]',
        className
      )}
    >
      <img
        src={event.image}
        alt={event.title}
        className="w-[60px] h-full rounded-lg object-cover bg-brand-surface"
        referrerPolicy="no-referrer"
      />
      <div className="flex-1 ml-3 flex flex-col justify-center overflow-hidden">
        <h4 className="text-[14px] font-bold text-brand-text-primary line-clamp-1 truncate">
          {event.title}
        </h4>
        <p className="text-[9px] text-brand-text-secondary line-clamp-1 truncate translate-y-[1px]">
          {event.venue} · {event.distance}
        </p>
        <span
          className={cn(
            'text-[9px] font-bold mt-1',
            event.status === 'live' ? 'text-brand-live' : 'text-brand-accent'
          )}
        >
          {event.statusLabel}
        </span>
      </div>
    </div>
  );
};
