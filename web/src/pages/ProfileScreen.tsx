import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Settings, Share2, Instagram, ChevronRight, CalendarCheck, PlusCircle } from 'lucide-react';
import { SafeScreen } from '../components/layout/SafeScreen';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { cn } from '../lib/utils';

import { motion, AnimatePresence } from 'motion/react';

export const ProfileScreen = () => {
  const navigate = useNavigate();
  const [isHost, setIsHost] = useState(false);
  const [activeTab, setActiveTab] = useState('Saved');

  const user = {
    name: 'Kelvin Mrema',
    username: '@kelvin_m',
    city: 'Dar es Salaam',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200',
    stats: {
      attended: 14,
      followers: 127,
      following: 84
    },
    instagram: 'kelvin_codes'
  };

  const renderStat = (label: string, value: number) => (
    <div className="flex flex-col items-center">
      <span className="text-xl font-black text-brand-text-primary italic italic-display">{value}</span>
      <span className="text-[10px] font-black text-brand-text-muted uppercase tracking-widest">{label}</span>
    </div>
  );

  return (
    <SafeScreen className="px-6 bg-brand-background">
      <div className="flex items-center justify-between py-6">
        <h1 className="text-3xl text-artistic-display text-brand-text-primary uppercase">Profile</h1>
        <motion.button 
          whileTap={{ scale: 0.9, rotate: 180 }}
          onClick={() => navigate('/settings')} 
          className="p-3 bg-brand-surface rounded-full border border-brand-border/10"
        >
          <Settings className="w-5 h-5 text-brand-text-primary" />
        </motion.button>
      </div>

      <div className="flex flex-col items-center mt-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 15 }}
          className="relative"
        >
          <div className={cn(
            "p-1.5 rounded-full transition-all duration-500",
            isHost ? "bg-brand-accent shadow-accent-glow" : "bg-brand-border"
          )}>
            <Avatar uri={user.image} name={user.name} size="xl" className="w-28 h-28" />
          </div>
          {isHost && (
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -bottom-2 -right-2 bg-brand-accent text-black p-1.5 rounded-full border-4 border-brand-background"
            >
              <PlusCircle className="w-4 h-4 fill-black" />
            </motion.div>
          )}
        </motion.div>
        
        <div className="text-center mt-6">
          <h2 className="text-3xl text-artistic-display text-brand-text-primary uppercase tracking-tighter">{user.name}</h2>
          <p className="text-[11px] font-bold text-brand-text-secondary mt-1 uppercase tracking-widest opacity-60">
            {user.username} — {user.city}
          </p>
        </div>
      </div>

      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="flex items-center justify-center gap-10 mt-10 mb-10 p-6 bg-brand-surface/20 rounded-[2rem] border border-brand-border/10"
      >
        {renderStat('Attended', user.stats.attended)}
        <div className="w-px h-8 bg-brand-border/20" />
        {renderStat('Followers', user.stats.followers)}
        <div className="w-px h-8 bg-brand-border/20" />
        {renderStat('Following', user.stats.following)}
      </motion.div>

      <div className="flex gap-4 mb-10">
        <Button label="Edit Identity" variant="secondary" className="flex-1 h-16 font-black uppercase text-xs tracking-widest" />
        <motion.button 
          whileTap={{ scale: 0.9 }}
          className="w-16 h-16 rounded-[2rem] bg-brand-surface-elevated border border-brand-border flex items-center justify-center"
        >
          <Share2 className="w-6 h-6 text-brand-text-primary" />
        </motion.button>
      </div>

      {/* Host Mode Toggle */}
      <motion.div 
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className={cn(
          'p-7 rounded-[2.5rem] border-2 transition-all mb-4 relative overflow-hidden',
          isHost ? 'border-brand-accent bg-brand-accent/5 shadow-accent-glow/10' : 'border-brand-border bg-brand-surface/30'
        )}
      >
        {isHost && (
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-accent/5 blur-3xl -z-10" />
        )}
        <div className="flex items-center justify-between">
          <div>
            <h3 className={cn('text-[13px] font-black uppercase tracking-[0.2em]', isHost ? 'text-brand-accent' : 'text-brand-text-primary')}>
              {isHost ? 'Zenvy Creator Active' : 'Start Hosting'}
            </h3>
            <p className="text-[11px] font-bold text-brand-text-secondary mt-1 uppercase tracking-tight opacity-70">
              {isHost ? 'You can post and manage events' : 'Join our vibrant network'}
            </p>
          </div>
          <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={() => {
              const nextState = !isHost;
              setIsHost(nextState);
              if (nextState) {
                // Short delay to allow toggle animation to feel natural
                setTimeout(() => navigate('/event/create'), 300);
              }
            }}
            className={cn(
              'w-14 h-7 rounded-full relative transition-colors shadow-inner',
              isHost ? 'bg-brand-accent' : 'bg-brand-border'
            )}
          >
            <motion.div 
              layout
              transition={{ type: 'spring', damping: 20, stiffness: 300 }}
              className="absolute top-1 left-1 w-5 h-5 bg-brand-background rounded-full shadow-lg" 
              style={{ x: isHost ? 26 : 0 }}
            />
          </motion.button>
        </div>
      </motion.div>

      {/* Instagram Link */}
      <motion.button 
        initial={{ x: 20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="w-full p-7 rounded-[2.5rem] border border-brand-border/10 bg-brand-surface/30 flex items-center justify-between group h-auto text-left hover:border-brand-accent/40 transition-all"
      >
        <div className="flex items-center gap-5">
          <div className="w-12 h-12 rounded-2xl bg-brand-background/50 flex items-center justify-center border border-brand-border/10">
            <Instagram className="w-6 h-6 text-brand-text-primary" />
          </div>
          <div>
            <h3 className="text-[13px] font-black text-brand-text-primary uppercase tracking-widest">Digital Presence</h3>
            <p className="text-[11px] font-bold text-brand-text-muted mt-1 uppercase tracking-tighter italic">
              {user.instagram ? `@${user.instagram}` : 'Not linked'}
            </p>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-brand-text-muted group-hover:text-brand-accent transition-colors" />
      </motion.button>

      <div className="flex border-b border-brand-border/10 mt-14 mb-6 px-2 relative">
        {(isHost ? ['My Events', 'Saved', 'Attended'] : ['Saved', 'Attended', 'Following']).map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button 
              key={tab} 
              onClick={() => setActiveTab(tab)}
              className={cn(
                'pb-4 px-3 mr-8 text-[11px] font-black uppercase tracking-[0.2em] transition-all relative outline-none',
                isActive ? 'text-brand-accent' : 'text-brand-text-muted hover:text-brand-text-secondary'
              )}
            >
              {tab}
              {isActive && (
                <motion.div 
                  layoutId="profile-tab"
                  className="absolute bottom-0 left-0 right-0 h-1 bg-brand-accent rounded-full shadow-accent-glow" 
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-6 pb-20">
         <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              {isHost && activeTab === 'My Events' ? (
                <Button 
                   label="Post Creator Event" 
                   onClick={() => navigate('/event/create')} 
                   className="h-16 font-black italic tracking-widest"
                   fullWidth
                />
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <motion.div
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    transition={{ repeat: Infinity, duration: 2, repeatType: 'reverse' }}
                  >
                    <CalendarCheck className="w-16 h-16 text-brand-border/30 mb-6" />
                  </motion.div>
                  <p className="text-[11px] font-black text-brand-text-muted uppercase tracking-[0.2em]">Zero artifacts here</p>
                </div>
              )}
            </motion.div>
         </AnimatePresence>
      </div>
    </SafeScreen>
  );
};
