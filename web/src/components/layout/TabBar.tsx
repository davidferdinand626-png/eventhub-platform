import React from 'react';
import { Home, Map, Search, Bookmark, User } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export const TabBar = () => {
  const location = useLocation();

  const tabs = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Map', path: '/map', icon: Map },
    { name: 'Search', path: '/search', icon: Search },
    { name: 'Saved', path: '/saved', icon: Bookmark },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-1 p-2 bg-brand-surface/70 backdrop-blur-2xl border border-brand-accent/20 rounded-full shadow-2xl z-50">
      {tabs.map((tab) => {
        const isActive = location.pathname === tab.path;
        const Icon = tab.icon;

        return (
          <NavLink
            key={tab.path}
            to={tab.path}
            className="relative p-3 outline-none group"
          >
            {isActive && (
              <motion.div
                layoutId="tab-active"
                className="absolute inset-0 bg-brand-accent rounded-full shadow-accent-glow"
                transition={{ type: 'spring', bounce: 0.25, duration: 0.5 }}
              />
            )}
            <Icon 
              className={cn(
                'w-5 h-5 relative z-10 transition-all duration-300 group-active:scale-90',
                isActive ? 'text-black' : 'text-brand-text-muted hover:text-brand-text-primary'
              )} 
            />
          </NavLink>
        );
      })}
    </div>
  );
};
