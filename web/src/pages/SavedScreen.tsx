import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, CheckCircle2 } from 'lucide-react';
import { SafeScreen } from '../components/layout/SafeScreen';
import { useEventsStore } from '../store/events.store';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export const SavedScreen = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'attended'>('upcoming');
  const { savedEvents, attendedEvents } = useEventsStore();

  return (
    <SafeScreen className="px-4 bg-brand-background">
      <div className="pt-6 mb-8">
        <h1 className="text-3xl text-artistic-display text-brand-text-primary uppercase tracking-tighter">Saved</h1>
        <p className="text-[10px] font-black text-brand-text-muted uppercase tracking-[0.2em] mt-1 opacity-60">
          {savedEvents.length} upcoming · {attendedEvents.length} attended
        </p>
      </div>

      <div className="flex bg-brand-surface rounded-2xl p-1 mb-8">
        {(['upcoming', 'attended'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'flex-1 py-2.5 text-[11px] font-black rounded-xl transition-all uppercase tracking-widest',
              activeTab === tab ? 'bg-brand-surface-elevated text-brand-accent shadow-sm' : 'text-brand-text-secondary'
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'upcoming' ? (
          <motion.div
            key="upcoming"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {savedEvents.length === 0 ? (
              <div className="flex flex-col items-center justify-center pt-24 text-center px-12">
                <motion.div
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ repeat: Infinity, duration: 2.5 }}
                  className="w-16 h-16 rounded-full bg-brand-surface flex items-center justify-center mb-6"
                >
                  <Bookmark className="w-8 h-8 text-brand-text-muted" />
                </motion.div>
                <h2 className="text-[15px] font-black text-brand-text-primary mb-2 uppercase tracking-tight">Nothing saved yet</h2>
                <p className="text-[12px] text-brand-text-secondary leading-relaxed">
                  Tap the bookmark on any event to save it here for easy access.
                </p>
              </div>
            ) : (
              <div className="space-y-4 pb-24">
                {savedEvents.map((event, idx) => (
                  <motion.button
                    key={event.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.06 }}
                    onClick={() => navigate(`/event/${event.id}`)}
                    className="w-full flex items-center gap-4 p-4 bg-brand-surface/30 border border-brand-border/10 rounded-[2rem] text-left hover:border-brand-accent/30 transition-all"
                  >
                    <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0">
                      <img src={event.image} alt={event.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-[13px] font-black text-brand-text-primary uppercase tracking-tight truncate">{event.title}</h4>
                      <p className="text-[10px] font-bold text-brand-text-muted uppercase tracking-tight mt-0.5 truncate">{event.venue}</p>
                      <p className="text-[10px] font-black text-brand-accent uppercase tracking-widest mt-1">{event.time}</p>
                    </div>
                    <Bookmark className="w-4 h-4 text-brand-accent fill-brand-accent shrink-0" />
                  </motion.button>
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="attended"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {attendedEvents.length === 0 ? (
              <div className="flex flex-col items-center justify-center pt-24 text-center px-12">
                <motion.div
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ repeat: Infinity, duration: 2.5 }}
                  className="w-16 h-16 rounded-full bg-brand-surface flex items-center justify-center mb-6"
                >
                  <CheckCircle2 className="w-8 h-8 text-brand-text-muted" />
                </motion.div>
                <h2 className="text-[15px] font-black text-brand-text-primary mb-2 uppercase tracking-tight">No history yet</h2>
                <p className="text-[12px] text-brand-text-secondary leading-relaxed">
                  Events you mark as attended will build your Zenvy story here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 pb-24">
                {attendedEvents.map((item, idx) => (
                  <motion.button
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.06 }}
                    onClick={() => navigate(`/event/${item.id}`)}
                    className="relative aspect-square rounded-2xl overflow-hidden group"
                  >
                    <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-black/40 p-3 flex flex-col justify-end">
                      <div className="flex items-center gap-1.5 mb-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-brand-accent" />
                        <span className="text-[10px] font-bold text-brand-accent uppercase">Attended</span>
                      </div>
                      <h4 className="text-[13px] font-bold text-white line-clamp-1">{item.title}</h4>
                    </div>
                  </motion.button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </SafeScreen>
  );
};
