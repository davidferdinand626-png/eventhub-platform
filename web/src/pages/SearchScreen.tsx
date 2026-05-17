import React, { useState } from 'react';
import { Search as SearchIcon, Moon, Music, Utensils, Palette, Trophy, Code, History, Filter, SlidersHorizontal } from 'lucide-react';
import { SafeScreen } from '../components/layout/SafeScreen';
import { Input } from '../components/ui/Input';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

const FILTERS = [
  { id: 'today', label: 'Today' },
  { id: 'weekend', label: 'This Weekend' },
  { id: 'free', label: 'Free Entry' },
  { id: 'nearby', label: 'Under 5km' },
  { id: 'live', label: 'Live Now' },
];

const SEARCH_CATEGORIES = [
  { id: '1', label: 'Nightlife', icon: Moon },
  { id: '2', label: 'Music', icon: Music },
  { id: '3', label: 'Food', icon: Utensils },
  { id: '4', label: 'Art', icon: Palette },
  { id: '5', label: 'Sports', icon: Trophy },
  { id: '6', label: 'Tech', icon: Code },
];

export const SearchScreen = () => {
  const [query, setQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  const toggleFilter = (id: string) => {
    setActiveFilters(prev => 
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
  };

  return (
    <SafeScreen className="px-6 bg-brand-background">
      <div className="pt-8 mb-8 flex items-center justify-between">
        <h1 className="text-4xl text-artistic-display text-brand-text-primary uppercase tracking-tight">Discover</h1>
        <motion.button 
          whileTap={{ scale: 0.9 }}
          className="p-3 bg-brand-surface rounded-full border border-brand-border/10 relative"
        >
          <SlidersHorizontal className="w-5 h-5 text-brand-accent" />
          {activeFilters.length > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-brand-accent text-black text-[9px] font-black rounded-full flex items-center justify-center border-2 border-brand-background">
              {activeFilters.length}
            </span>
          )}
        </motion.button>
      </div>

      <div className="mb-6">
        <div className="relative">
          <Input
            label=""
            placeholder="COLLECTIVE, ARTISTS, VENUES..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="mb-0 h-16 text-lg font-bold uppercase tracking-tighter"
          />
          <SearchIcon className="absolute right-5 top-1/2 -translate-y-1/2 w-6 h-6 text-brand-text-muted opacity-50 pointer-events-none" />
        </div>
      </div>

      {/* Filter Scrollable List */}
      <div className="flex overflow-x-auto no-scrollbar gap-2 mb-10 pb-2 -mx-2 px-2">
        {FILTERS.map((filter) => {
          const isActive = activeFilters.includes(filter.id);
          return (
            <motion.button
              key={filter.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => toggleFilter(filter.id)}
              className={cn(
                "px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all border",
                isActive 
                  ? "bg-brand-accent border-brand-accent text-black shadow-accent-glow" 
                  : "bg-brand-surface border-brand-border/10 text-brand-text-muted hover:border-brand-accent/40"
              )}
            >
              {filter.label}
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {query.length === 0 ? (
          <motion.div 
            key="initial"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col gap-10"
          >
          <div>
            <h3 className="text-[14px] font-bold text-brand-text-secondary mb-4">Browse Categories</h3>
            <div className="grid grid-cols-2 gap-3">
              {SEARCH_CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.id}
                    className="flex flex-col items-center justify-center gap-2 h-24 bg-brand-surface border border-brand-border rounded-xl hover:border-brand-accent transition-colors"
                  >
                    <Icon className="w-6 h-6 text-brand-accent" />
                    <span className="text-[12px] font-semibold text-brand-text-primary">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          
          <div>
            <h3 className="text-[14px] font-bold text-brand-text-secondary mb-3">Recent Searches</h3>
            <div className="flex flex-col gap-1">
              {['Amapiano', 'Masaki', 'Yoga'].map((term) => (
                <button 
                  key={term} 
                  className="flex items-center gap-3 py-3 text-brand-text-secondary hover:text-brand-text-primary transition-colors border-b border-brand-border-subtle last:border-0"
                >
                  <History className="w-4 h-4 text-brand-text-muted" />
                  <span className="text-[13px]">{term}</span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      ) : (
          <motion.div 
            key="results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center pt-24 text-center"
          >
            <div className="w-20 h-20 rounded-full bg-brand-surface border border-brand-border flex items-center justify-center mb-6">
              <SearchIcon className="w-10 h-10 text-brand-text-muted opacity-20" />
            </div>
            <p className="text-[11px] font-black text-brand-text-muted uppercase tracking-[0.2em] max-w-[200px]">
              No signal for "{query}" in current perimeter
            </p>
            <button 
              onClick={() => {setQuery(''); setActiveFilters([]);}}
              className="mt-6 text-brand-accent text-[10px] font-black uppercase tracking-widest hover:underline"
            >
              Clear all parameters
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </SafeScreen>
  );
};
