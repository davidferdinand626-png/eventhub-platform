import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Bell, Calendar, Users, Star, Zap } from 'lucide-react';
import { SafeScreen } from '../components/layout/SafeScreen';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

type NotifType = 'live' | 'rsvp' | 'follow' | 'remind';

interface Notification {
  id: string;
  type: NotifType;
  title: string;
  body: string;
  time: string;
  read: boolean;
}

const MOCK_NOTIFS: Notification[] = [
  { id: '1', type: 'live', title: 'Amapiano Night is LIVE', body: 'Elements, Masaki just kicked off. Head there now!', time: '2m ago', read: false },
  { id: '2', type: 'rsvp', title: '14 people joined your event', body: 'Coastal Seafood Festival now has 89 RSVPs.', time: '1h ago', read: false },
  { id: '3', type: 'follow', title: 'Elements Dar started following you', body: 'Your network is growing in Dar es Salaam.', time: '3h ago', read: true },
  { id: '4', type: 'remind', title: 'Reminder: Jazz Lounge tomorrow', body: 'George & Dragon, Masaki · Wed 21 May · 7 PM', time: '5h ago', read: true },
  { id: '5', type: 'live', title: 'Street Food Fest is happening now', body: 'Slipway, Msasani — doors are open!', time: '1d ago', read: true },
];

const iconFor = (type: NotifType) => {
  switch (type) {
    case 'live': return Zap;
    case 'rsvp': return Users;
    case 'follow': return Star;
    case 'remind': return Calendar;
  }
};

const colorFor = (type: NotifType) => {
  switch (type) {
    case 'live': return 'text-brand-live bg-brand-live/10 border-brand-live/20';
    case 'rsvp': return 'text-brand-accent bg-brand-accent/10 border-brand-accent/20';
    case 'follow': return 'text-purple-400 bg-purple-400/10 border-purple-400/20';
    case 'remind': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
  }
};

export const NotificationsScreen = () => {
  const navigate = useNavigate();
  const [notifs, setNotifs] = useState(MOCK_NOTIFS);
  const unreadCount = notifs.filter(n => !n.read).length;

  const markAllRead = () => setNotifs(prev => prev.map(n => ({ ...n, read: true })));
  const markRead = (id: string) => setNotifs(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));

  return (
    <SafeScreen className="px-0 bg-brand-background">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-6 sticky top-0 bg-brand-background/90 backdrop-blur-xl z-40 border-b border-brand-border/10">
        <div className="flex items-center gap-4">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-brand-surface border border-brand-border flex items-center justify-center"
          >
            <ChevronLeft className="w-5 h-5 text-brand-text-primary" />
          </motion.button>
          <div>
            <h1 className="text-2xl font-black text-brand-text-primary uppercase tracking-tighter">Alerts</h1>
            {unreadCount > 0 && (
              <p className="text-[10px] font-black text-brand-accent uppercase tracking-widest">{unreadCount} new</p>
            )}
          </div>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="text-[10px] font-black text-brand-text-muted uppercase tracking-widest hover:text-brand-accent transition-colors"
          >
            Mark all read
          </button>
        )}
      </div>

      <div className="px-4 py-4 space-y-3 pb-24">
        <AnimatePresence>
          {notifs.map((notif, idx) => {
            const Icon = iconFor(notif.type);
            const colorClass = colorFor(notif.type);
            return (
              <motion.button
                key={notif.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                onClick={() => markRead(notif.id)}
                className={cn(
                  'w-full text-left flex items-start gap-4 p-5 rounded-[1.75rem] border transition-all',
                  notif.read
                    ? 'bg-brand-surface/20 border-brand-border/10'
                    : 'bg-brand-surface/50 border-brand-border/30 shadow-sm'
                )}
              >
                <div className={cn('w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0', colorClass)}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className={cn(
                      'text-[13px] font-black uppercase tracking-tight leading-tight',
                      notif.read ? 'text-brand-text-secondary' : 'text-brand-text-primary'
                    )}>
                      {notif.title}
                    </h4>
                    {!notif.read && (
                      <div className="w-2 h-2 rounded-full bg-brand-accent shrink-0 mt-1 shadow-accent-glow" />
                    )}
                  </div>
                  <p className="text-[11px] text-brand-text-muted mt-1 leading-relaxed">{notif.body}</p>
                  <span className="text-[10px] font-black text-brand-text-muted uppercase tracking-widest mt-2 block opacity-50">{notif.time}</span>
                </div>
              </motion.button>
            );
          })}
        </AnimatePresence>

        {notifs.length === 0 && (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <Bell className="w-16 h-16 text-brand-border/30 mb-6" />
            <p className="text-[11px] font-black text-brand-text-muted uppercase tracking-[0.2em]">All caught up</p>
          </div>
        )}
      </div>
    </SafeScreen>
  );
};
