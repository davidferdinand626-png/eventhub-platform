import React from 'react';
import { Bookmark, Share2, Navigation, Link, Check } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { cn } from '../../lib/utils';
import { motion } from 'motion/react';

export interface EventData {
  id: string;
  title: string;
  venue: string;
  time: string;
  category: string;
  image: string;
  distance: string;
  status: 'live' | 'upcoming';
  statusLabel: string;
  rsvpCount: number;
}

interface EventCardProps {
  event: EventData;
  onPress: () => void;
  onSave: (e: React.MouseEvent) => void;
  onShare?: (e: React.MouseEvent) => void;
  onDirections?: (e: React.MouseEvent) => void;
  isSaved: boolean;
  className?: string;
  index?: number;
  key?: string | number;
}

export const EventCard = ({ event, onPress, onSave, onShare, onDirections, isSaved, className, index = 0 }: EventCardProps) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopyLink = (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = window.location.origin + `/event/${event.id}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onShare) onShare(e);
    else {
      // Default share logic
      if (navigator.share) {
        navigator.share({
          title: event.title,
          text: `Check out ${event.title} at ${event.venue}`,
          url: window.location.origin + `/event/${event.id}`,
        }).catch(() => {});
      }
    }
  };

  const handleDirections = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDirections) onDirections(e);
    else {
      // Default directions logic - opens maps
      const query = encodeURIComponent(`${event.venue}, Dar es Salaam`);
      window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ 
        type: 'spring', 
        damping: 25, 
        stiffness: 120, 
        delay: index * 0.05 
      }}
      whileTap={{ scale: 0.97 }}
      onClick={onPress}
      className={cn(
        'mx-4 mb-6 card-artistic group cursor-pointer transition-all',
        className
      )}
    >
      {/* Cover Image */}
      <div className="relative h-[180px] w-full overflow-hidden">
        <motion.img 
          src={event.image} 
          alt={event.title} 
          className="w-full h-full object-cover grayscale-[20%] group-hover:grayscale-0 transition-all duration-700" 
          whileHover={{ scale: 1.05 }}
          referrerPolicy="no-referrer" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-background/90 via-transparent to-transparent" />
        <div className="absolute inset-0 p-4 flex flex-col justify-between">
          <div className="flex justify-end">
            <div className="bg-black/80 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black text-white uppercase tracking-tighter">
              {event.distance}
            </div>
          </div>
          <div className="flex justify-start">
            <Badge label={event.statusLabel} variant={event.status} />
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-5">
        <h3 className="text-2xl text-artistic-display text-brand-text-primary line-clamp-2 mb-3 group-hover:text-brand-accent transition-colors">
          {event.title.toUpperCase()}
        </h3>
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-bold text-brand-text-secondary uppercase tracking-tighter">
            {event.venue} — {event.time}
          </p>
          <span className="text-[10px] text-brand-accent font-black uppercase tracking-widest bg-brand-accent-dim px-2 py-0.5 rounded">
            {event.category}
          </span>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-5 py-4 border-t border-brand-border/30 bg-brand-surface/20">
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {[1,2,3].map(i => (
              <div key={i} className="w-6 h-6 rounded-full border-2 border-brand-background bg-brand-surface-elevated" />
            ))}
          </div>
          <span className="text-[11px] font-black text-brand-text-muted italic uppercase tracking-tighter">
            +{event.rsvpCount} ATTENDING
          </span>
        </div>
        
        <div className="flex items-center gap-1">
          <motion.button
            whileTap={{ scale: 0.8 }}
            onClick={handleShare}
            className="p-2.5 hover:bg-brand-accent-dim rounded-2xl border border-transparent hover:border-brand-accent/30 transition-all group/btn"
            title="Share"
          >
            <Share2 className="w-5 h-5 text-brand-text-muted transition-all group-hover/btn:text-brand-accent" />
          </motion.button>
          
          <motion.button
            whileTap={{ scale: 0.8 }}
            onClick={handleDirections}
            className="p-2.5 hover:bg-brand-accent-dim rounded-2xl border border-transparent hover:border-brand-accent/30 transition-all group/btn"
            title="Directions"
          >
            <Navigation className="w-5 h-5 text-brand-text-muted transition-all group-hover/btn:text-brand-accent" />
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.8 }}
            onClick={handleCopyLink}
            className="p-2.5 hover:bg-brand-accent-dim rounded-2xl border border-transparent hover:border-brand-accent/30 transition-all group/btn"
            title="Copy Link"
          >
            {copied ? (
              <Check className="w-5 h-5 text-brand-live transition-all" />
            ) : (
              <Link className="w-5 h-5 text-brand-text-muted transition-all group-hover/btn:text-brand-accent" />
            )}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.8 }}
            onClick={(e) => {
              e.stopPropagation();
              onSave(e);
            }}
            className="p-2.5 hover:bg-brand-accent-dim rounded-2xl border border-transparent hover:border-brand-accent/30 transition-all"
            title="Save"
          >
            <Bookmark
              className={cn('w-5 h-5 transition-all outline-none', isSaved ? 'fill-brand-accent text-brand-accent scale-110' : 'text-brand-text-muted')}
            />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};
