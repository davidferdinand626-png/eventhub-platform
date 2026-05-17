import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Bell, MapPin, Shield, Moon, Globe, LogOut, Trash2 } from 'lucide-react';
import { SafeScreen } from '../components/layout/SafeScreen';
import { useAuthStore } from '../store/auth.store';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

const Toggle = ({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) => (
  <motion.button
    onClick={() => onChange(!value)}
    className={cn('w-12 h-6 rounded-full relative transition-colors', value ? 'bg-brand-accent' : 'bg-brand-border')}
  >
    <motion.div
      layout
      transition={{ type: 'spring', damping: 20, stiffness: 300 }}
      className="absolute top-1 left-1 w-4 h-4 bg-brand-background rounded-full shadow"
      style={{ x: value ? 24 : 0 }}
    />
  </motion.button>
);

interface SettingRow {
  icon: React.ElementType;
  label: string;
  sublabel?: string;
  toggle?: boolean;
  danger?: boolean;
  onPress?: () => void;
}

export const SettingsScreen = () => {
  const navigate = useNavigate();
  const { logout } = useAuthStore();

  const [notifEvents, setNotifEvents] = useState(true);
  const [notifFollowers, setNotifFollowers] = useState(true);
  const [locationAlways, setLocationAlways] = useState(false);
  const [darkMode, setDarkMode] = useState(true);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/auth/phone', { replace: true });
  };

  const sections: { title: string; rows: SettingRow[] }[] = [
    {
      title: 'Notifications',
      rows: [
        { icon: Bell, label: 'Event Alerts', sublabel: 'Live events & upcoming reminders', toggle: true },
        { icon: Bell, label: 'New Followers', sublabel: 'When someone follows you', toggle: true },
      ],
    },
    {
      title: 'Privacy',
      rows: [
        { icon: MapPin, label: 'Location Access', sublabel: locationAlways ? 'Always' : 'While using app', toggle: true },
        { icon: Globe, label: 'Public Profile', sublabel: 'Others can discover you', toggle: false },
        { icon: Shield, label: 'Privacy Policy', onPress: () => {} },
      ],
    },
    {
      title: 'Appearance',
      rows: [
        { icon: Moon, label: 'Dark Mode', sublabel: 'Zenvy stays dark by default', toggle: true },
      ],
    },
    {
      title: 'Account',
      rows: [
        { icon: LogOut, label: 'Log Out', onPress: handleLogout },
        { icon: Trash2, label: 'Delete Account', danger: true, onPress: () => setShowDeleteConfirm(true) },
      ],
    },
  ];

  const toggleMap: Record<string, [boolean, (v: boolean) => void]> = {
    'Event Alerts': [notifEvents, setNotifEvents],
    'New Followers': [notifFollowers, setNotifFollowers],
    'Location Access': [locationAlways, setLocationAlways],
    'Public Profile': [false, () => {}],
    'Dark Mode': [darkMode, setDarkMode],
  };

  return (
    <SafeScreen className="px-0 bg-brand-background">
      {/* Header */}
      <div className="flex items-center gap-4 px-6 py-6 sticky top-0 bg-brand-background/90 backdrop-blur-xl z-40 border-b border-brand-border/10">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-full bg-brand-surface border border-brand-border flex items-center justify-center"
        >
          <ChevronLeft className="w-5 h-5 text-brand-text-primary" />
        </motion.button>
        <h1 className="text-2xl font-black text-brand-text-primary uppercase tracking-tighter">Settings</h1>
      </div>

      <div className="px-4 py-6 space-y-8 pb-24">
        {sections.map((section, si) => (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: si * 0.08 }}
          >
            <h3 className="text-[10px] font-black text-brand-accent uppercase tracking-[0.3em] mb-3 px-2">{section.title}</h3>
            <div className="space-y-2">
              {section.rows.map((row) => {
                const Icon = row.icon;
                const toggleEntry = toggleMap[row.label];
                return (
                  <button
                    key={row.label}
                    onClick={row.onPress}
                    className={cn(
                      'w-full flex items-center gap-4 p-5 rounded-[1.75rem] border transition-all text-left',
                      row.danger
                        ? 'border-red-500/20 bg-red-500/5 hover:border-red-500/40'
                        : 'border-brand-border/10 bg-brand-surface/20 hover:border-brand-border/30'
                    )}
                  >
                    <div className={cn(
                      'w-10 h-10 rounded-xl flex items-center justify-center border shrink-0',
                      row.danger ? 'border-red-500/20 bg-red-500/10' : 'border-brand-border/10 bg-brand-surface'
                    )}>
                      <Icon className={cn('w-5 h-5', row.danger ? 'text-red-400' : 'text-brand-text-primary')} />
                    </div>
                    <div className="flex-1">
                      <p className={cn(
                        'text-[13px] font-black uppercase tracking-tight',
                        row.danger ? 'text-red-400' : 'text-brand-text-primary'
                      )}>
                        {row.label}
                      </p>
                      {row.sublabel && (
                        <p className="text-[10px] text-brand-text-muted uppercase tracking-tight mt-0.5">{row.sublabel}</p>
                      )}
                    </div>
                    {row.toggle && toggleEntry ? (
                      <Toggle value={toggleEntry[0]} onChange={toggleEntry[1]} />
                    ) : !row.danger ? (
                      <ChevronRight className="w-4 h-4 text-brand-text-muted" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Delete Confirm Modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowDeleteConfirm(false)}
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-sm bg-brand-surface-elevated border border-red-500/30 rounded-[2.5rem] p-8 shadow-2xl"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-red-500 rounded-t-[2.5rem]" />
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center mb-6">
                  <Trash2 className="w-8 h-8 text-red-400" />
                </div>
                <h3 className="text-2xl font-black text-brand-text-primary uppercase tracking-tight mb-2">Delete Account?</h3>
                <p className="text-sm text-brand-text-secondary leading-relaxed mb-8">
                  This will permanently remove your profile, events and data from Zenvy. This cannot be undone.
                </p>
                <div className="flex flex-col w-full gap-3">
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="h-14 rounded-[1.5rem] bg-brand-surface border border-brand-border text-[13px] font-black text-brand-text-primary uppercase tracking-widest"
                  >
                    Keep My Account
                  </button>
                  <button
                    onClick={handleLogout}
                    className="h-12 text-[11px] font-black text-red-400 uppercase tracking-[0.2em] hover:text-red-300 transition-colors"
                  >
                    Yes, Delete Everything
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </SafeScreen>
  );
};
