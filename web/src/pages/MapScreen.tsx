import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search as SearchIcon, Crosshair, XCircle } from 'lucide-react';
import { SafeScreen } from '../components/layout/SafeScreen';
import { EventCardMini } from '../components/event/EventCardMini';
import { Button } from '../components/ui/Button';

const MOCK_MAP_EVENTS = [
  { id: '1', title: 'Elements Amapiano Night', category: 'Nightlife', lat: -6.758, lng: 39.278, isLive: true, venue: 'Masaki', distance: '0.4km', statusLabel: 'Live Now', image: 'https://images.unsplash.com/photo-1570872626485-d8ffea69f463?q=80&w=200' },
  { id: '2', title: 'Jazz Lounge', category: 'Music', lat: -6.765, lng: 39.282, isLive: false, venue: 'Oysterbay', distance: '1.2km', statusLabel: 'Sat · 7PM', image: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?q=80&w=200' },
];

import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export const MapScreen = () => {
  const navigate = useNavigate();
  const [selectedEvent, setSelectedEvent] = useState<any>(null);

  return (
    <SafeScreen className="relative overflow-hidden bg-brand-background">
      {/* Map Background — stylised grid representing Dar es Salaam */}
      <div className="absolute inset-0 bg-[#0a0f0a] flex items-center justify-center overflow-hidden">
        {/* Street grid pattern */}
        <div className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: `
              linear-gradient(to right, #C8FF57 1px, transparent 1px),
              linear-gradient(to bottom, #C8FF57 1px, transparent 1px)
            `,
            backgroundSize: '48px 48px',
          }}
        />
        {/* Wider arterial roads */}
        <div className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `
              linear-gradient(to right, #C8FF57 2px, transparent 2px),
              linear-gradient(to bottom, #C8FF57 2px, transparent 2px)
            `,
            backgroundSize: '192px 192px',
          }}
        />
        {/* Ocean/coastline gradient to the east */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-blue-950/40 to-transparent pointer-events-none" />
        {/* Ambient glow for Masaki area */}
        <div className="absolute top-[35%] left-[40%] w-48 h-48 rounded-full bg-brand-accent/5 blur-3xl pointer-events-none" />
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-brand-surface/80 backdrop-blur-xl px-6 py-3 rounded-full border border-brand-accent/20 text-[11px] font-black uppercase tracking-widest text-brand-accent shadow-accent-glow"
          >
            Dar es Salaam · Live Map
          </motion.div>
        </div>
      </div>

      {/* Mock Pins — positioned over the map */}
      {MOCK_MAP_EVENTS.map(event => (
        <motion.button
          key={event.id}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setSelectedEvent(event)}
          className="absolute z-10"
          style={{
            top: event.id === '1' ? '40%' : '55%',
            left: event.id === '1' ? '45%' : '60%'
          }}
        >
          <div className="flex flex-col items-center group">
            <div className={cn(
              "px-3 py-1.5 rounded-xl border-2 bg-brand-surface-elevated/90 backdrop-blur-md text-[10px] font-black text-brand-text-primary whitespace-nowrap uppercase tracking-tighter shadow-2xl transition-colors",
              event.isLive ? 'border-brand-live' : 'border-brand-accent',
              selectedEvent?.id === event.id && 'ring-4 ring-brand-accent/30'
            )}>
              {event.title}
            </div>
            <div className={cn(
              "w-2 h-2 rotate-45 -mt-1 shadow-2xl",
              event.isLive ? 'bg-brand-live' : 'bg-brand-accent'
            )} />
          </div>
        </motion.button>
      ))}

      {/* Floating Search Bar */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="absolute top-12 md:top-8 left-6 right-6 z-10"
      >
        <div className="flex items-center bg-brand-surface/80 backdrop-blur-xl rounded-2xl px-5 h-16 border border-brand-border/10 shadow-glass">
          <SearchIcon className="w-5 h-5 text-brand-accent" />
          <input 
            placeholder="Explore the area..." 
            className="flex-1 ml-4 bg-transparent text-[15px] font-bold text-brand-text-primary placeholder:text-brand-text-muted outline-none uppercase tracking-tighter"
          />
        </div>
      </motion.div>

      {/* Bottom Sheet UI */}
      <div className="absolute bottom-4 left-4 right-4 z-20 md:left-28 md:right-8 md:bottom-8">
        <AnimatePresence mode="wait">
          {selectedEvent && (
            <motion.button 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              onClick={() => setSelectedEvent(null)}
              className="flex items-center gap-2 text-[10px] font-black text-brand-text-muted mb-4 ml-2 uppercase tracking-widest hover:text-brand-accent transition-colors"
            >
              <XCircle className="w-4 h-4" /> Reset map
            </motion.button>
          )}
        </AnimatePresence>

        <motion.div 
          layout
          className="bg-brand-surface/60 backdrop-blur-2xl border border-brand-border/10 rounded-[2.5rem] shadow-glass overflow-hidden flex flex-col"
        >
          <div className="w-12 h-1.5 bg-brand-border/20 rounded-full mx-auto my-4 shrink-0" />
          <div className="px-6 pb-8 overflow-y-auto max-h-[50vh]">
            <AnimatePresence mode="wait">
              {selectedEvent ? (
                <motion.div
                  key="selected"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ type: 'spring', damping: 20 }}
                >
                  <EventCardMini 
                    event={selectedEvent} 
                    onPress={() => navigate(`/event/${selectedEvent.id}`)} 
                    className="mb-0 border-0 bg-transparent p-0"
                  />
                  <div className="mt-6">
                     <Button 
                       label="Navigate to Event" 
                       onClick={() => navigate(`/event/${selectedEvent.id}`)} 
                       fullWidth
                       className="h-14 font-black italic tracking-widest"
                     />
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="list"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-4"
                >
                  <h3 className="text-[10px] font-black text-brand-accent mb-6 uppercase tracking-[0.3em] opacity-60">Trending in Masaki</h3>
                  {MOCK_MAP_EVENTS.map((event, idx) => (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                    >
                      <EventCardMini 
                        event={event} 
                        onPress={() => {
                          setSelectedEvent(event);
                          // In a real app we would pan the map
                        }} 
                      />
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* Recenter Button */}
      <motion.button 
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.9 }}
        className="absolute bottom-[44%] right-6 w-14 h-14 rounded-2xl bg-brand-accent flex items-center justify-center shadow-accent-glow z-10 border-2 border-brand-background"
      >
        <Crosshair className="w-7 h-7 text-black" />
      </motion.button>
    </SafeScreen>
  );
};
