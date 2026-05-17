import React from 'react';
import { Home, Map, Search, Plus, Bookmark, LogOut } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { useAuthStore } from '../../store/auth.store';
import { motion } from 'motion/react';

export const Sidebar = () => {
  const location = useLocation();
  const logout = useAuthStore(state => state.logout);

  const menuItems = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Map', path: '/map', icon: Map },
    { name: 'Search', path: '/search', icon: Search },
    { name: 'Create', path: '/event/create', icon: Plus },
    { name: 'Saved', path: '/saved', icon: Bookmark },
  ];

  return (
    <aside className="hidden md:flex w-24 border-r border-brand-border flex-col items-center py-10 justify-between shrink-0 bg-brand-background h-screen sticky top-0 z-50">
      <div className="flex flex-col items-center gap-10">
        {/* Brand Logo / Icon */}
        <motion.div 
           whileHover={{ scale: 1.1, rotate: 12 }}
           whileTap={{ scale: 0.9 }}
           className="w-12 h-12 bg-brand-accent flex items-center justify-center rounded-xl shadow-accent-glow cursor-pointer"
        >
            <div className="w-6 h-6 bg-brand-background rounded-sm rotate-45" />
        </motion.div>

        <nav className="flex flex-col gap-6 mt-6">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className="relative p-4 outline-none group"
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 bg-brand-accent rounded-2xl shadow-accent-glow"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <Icon className={cn(
                  'w-6 h-6 relative z-10 transition-colors duration-300',
                  isActive ? 'text-black' : 'text-brand-text-muted hover:text-brand-text-primary'
                )} />
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col items-center gap-10">
         <button 
           onClick={logout}
           className="p-3 text-brand-text-muted hover:text-brand-live hover:bg-brand-live-dim rounded-2xl transition-all active:scale-90"
         >
           <LogOut className="w-6 h-6" />
         </button>
         
         <div className="[writing-mode:vertical-lr] rotate-180 text-brand-text-muted font-black tracking-[0.4em] text-[10px] uppercase opacity-40">
           Dar Es Salaam
         </div>
      </div>
    </aside>
  );
};
