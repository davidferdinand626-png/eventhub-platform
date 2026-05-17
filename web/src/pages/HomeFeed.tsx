import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Search } from 'lucide-react';
import { SafeScreen } from '../components/layout/SafeScreen';
import { EventCard, EventData } from '../components/event/EventCard';
import { CategoryPills } from '../components/event/CategoryPills';
import { RightNowBadge } from '../components/event/RightNowBadge';
import { useEventsStore } from '../store/events.store';

const ALL_EVENTS: EventData[] = [
  {
    id: '1',
    title: 'Amapiano Night: Dar Edition',
    venue: 'Elements, Masaki',
    time: 'Tonight · 9:00 PM',
    category: 'Nightlife',
    image: 'https://images.unsplash.com/photo-1570872626485-d8ffea69f463?q=80&w=800&auto=format&fit=crop',
    distance: '0.8 km',
    status: 'live',
    statusLabel: 'Live Now',
    rsvpCount: 142
  },
  {
    id: '2',
    title: 'Coastal Seafood Festival',
    venue: 'Slipway, Msasani',
    time: 'Tomorrow · 12:00 PM',
    category: 'Food',
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=800&auto=format&fit=crop',
    distance: '2.4 km',
    status: 'upcoming',
    statusLabel: 'Tomorrow',
    rsvpCount: 89
  },
  {
    id: '3',
    title: 'Jazz Lounge with The Collective',
    venue: 'George & Dragon, Masaki',
    time: 'Wed, 21 May · 7:00 PM',
    category: 'Music',
    image: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?q=80&w=800&auto=format&fit=crop',
    distance: '1.2 km',
    status: 'upcoming',
    statusLabel: 'Upcoming',
    rsvpCount: 45
  },
  {
    id: '4',
    title: 'UDSM Campus Tech Expo',
    venue: 'UDSM Main Campus',
    time: 'Thu, 22 May · 10:00 AM',
    category: 'Campus',
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=800&auto=format&fit=crop',
    distance: '5.3 km',
    status: 'upcoming',
    statusLabel: 'Thu',
    rsvpCount: 210
  },
  {
    id: '5',
    title: 'Sunrise Yoga: Coco Beach',
    venue: 'Coco Beach, Msasani',
    time: 'Sun, 25 May · 6:00 AM',
    category: 'Outdoor',
    image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=800&auto=format&fit=crop',
    distance: '3.1 km',
    status: 'upcoming',
    statusLabel: 'Sun',
    rsvpCount: 34
  },
  {
    id: '6',
    title: 'Sauti Sol Tribute Night',
    venue: 'Mlimani City, Ubungo',
    time: 'Fri, 30 May · 8:00 PM',
    category: 'Music',
    image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=800&auto=format&fit=crop',
    distance: '8.7 km',
    status: 'upcoming',
    statusLabel: 'Fri',
    rsvpCount: 316
  },
];

export const HomeFeed = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const { saveEvent, unsaveEvent, isSaved } = useEventsStore();

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const MOCK_EVENTS = selectedCategory === 'All'
    ? ALL_EVENTS
    : ALL_EVENTS.filter(e => e.category === selectedCategory);

  const toggleSave = (event: EventData) => {
    if (isSaved(event.id)) {
      unsaveEvent(event.id);
    } else {
      saveEvent(event);
    }
  };

  return (
    <SafeScreen>
      {/* Header Bar */}
      <div className="flex items-center justify-between px-6 py-6 sticky top-0 bg-brand-background/90 backdrop-blur-xl z-40">
        <div className="flex items-start gap-1">
          <h1 className="text-3xl font-black tracking-tighter text-brand-text-primary uppercase">Zenvy</h1>
          <div className="w-2 h-2 rounded-full bg-brand-accent mt-5" />
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center bg-brand-surface border border-brand-border rounded-full px-4 py-1.5 gap-2 mr-2">
            <Search className="w-4 h-4 text-brand-text-muted" />
            <span className="text-[11px] font-bold text-brand-text-secondary uppercase tracking-tight">Masaki, TZ</span>
          </div>
          <button 
            onClick={() => navigate('/notifications')}
            className="w-10 h-10 flex items-center justify-center bg-brand-surface border border-brand-border rounded-full relative hover:border-brand-accent transition-colors"
          >
            <Bell className="w-5 h-5 text-brand-text-primary" />
            <div className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-brand-live ring-2 ring-brand-surface animate-pulse" />
          </button>
        </div>
      </div>

      {/* Hero-like Title for the Section */}
      <div className="px-6 mb-2">
         <h2 className="text-xs font-black text-brand-text-muted uppercase tracking-[0.2em]">Featured Events</h2>
      </div>

      {/* Categories */}
      <CategoryPills 
        selected={selectedCategory} 
        onChange={setSelectedCategory} 
        className="mb-2"
      />

      {/* Right Now Badge */}
      <RightNowBadge
        count={ALL_EVENTS.filter(e => e.status === 'live').length}
        onPress={() => {}}
      />

      {/* Feed */}
      <div className="pb-10">
        {isLoading ? (
          <div className="flex justify-center p-20">
            <div className="w-8 h-8 rounded-full border-2 border-brand-accent border-t-transparent animate-spin" />
          </div>
        ) : (
          MOCK_EVENTS.map((event, index) => (
            <EventCard
              key={event.id}
              index={index}
              event={event}
              onPress={() => navigate(`/event/${event.id}`)}
              onSave={() => toggleSave(event)}
              isSaved={isSaved(event.id)}
            />
          ))
        )}

        {MOCK_EVENTS.length === 0 && !isLoading && (
          <div className="flex flex-col items-center justify-center p-20 text-center">
            <Search className="w-12 h-12 text-brand-border mb-4" />
            <p className="text-[13px] text-brand-text-secondary">No {selectedCategory} events nearby right now.</p>
          </div>
        )}
      </div>
    </SafeScreen>
  );
};
