import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SafeScreen } from '../../../components/layout/SafeScreen';
import { Button } from '../../../components/ui/Button';
import { cn } from '../../../lib/utils';

const INTERESTS = [
  { id: 'nightlife', label: 'Nightlife', emoji: '🌙' },
  { id: 'music', label: 'Live Music', emoji: '🎵' },
  { id: 'food', label: 'Food Events', emoji: '🍽' },
  { id: 'art', label: 'Art & Culture', emoji: '🎨' },
  { id: 'sports', label: 'Sports', emoji: '⚽' },
  { id: 'outdoor', label: 'Outdoor', emoji: '🌿' },
  { id: 'campus', label: 'Campus', emoji: '🎓' },
  { id: 'tech', label: 'Tech', emoji: '💻' },
];

export const InterestsStep = () => {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string[]>([]);

  const toggleInterest = (id: string) => {
    setSelected(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  return (
    <SafeScreen className="px-6 py-12">
      <div className="flex flex-col flex-1 overflow-hidden">
        <div className="flex gap-2 justify-center mt-4 mb-10">
          <div className="w-2 h-2 rounded-full bg-brand-accent" />
          <div className="w-5 h-2 rounded-full bg-brand-accent transition-all" />
          <div className="w-2 h-2 rounded-full bg-brand-border" />
        </div>

        <h2 className="text-[28px] font-bold text-brand-text-primary">What kind of nights?</h2>
        <p className="text-[13px] text-brand-text-secondary mt-1 mb-8">Pick everything that sounds like you.</p>

        <div className="grid grid-cols-2 gap-4 overflow-y-auto pr-1">
          {INTERESTS.map((item) => {
            const isActive = selected.includes(item.id);
            return (
              <button 
                key={item.id}
                onClick={() => toggleInterest(item.id)}
                className={cn(
                  'h-24 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all',
                  isActive 
                    ? 'border-brand-accent bg-brand-accent/10' 
                    : 'border-brand-border bg-brand-surface'
                )}
              >
                <span className="text-2xl">{item.emoji}</span>
                <span className={cn('text-[12px] font-medium', isActive ? 'text-brand-accent' : 'text-brand-text-secondary')}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8">
        <p className="text-[11px] text-brand-text-muted text-center mb-4">{selected.length} selected</p>
        <Button 
          label="Let's go" 
          onClick={() => navigate('/onboarding/instagram')} 
          disabled={selected.length === 0} 
          fullWidth 
        />
      </div>
    </SafeScreen>
  );
};
