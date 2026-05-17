import { create } from 'zustand';
import { EventData } from '../components/event/EventCard';

interface EventsState {
  savedEvents: EventData[];
  attendedEvents: EventData[];
  saveEvent: (event: EventData) => void;
  unsaveEvent: (id: string) => void;
  isSaved: (id: string) => boolean;
  markAttended: (event: EventData) => void;
}

const loadSaved = (): EventData[] => {
  try {
    const raw = localStorage.getItem('zenvy_saved_events');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const loadAttended = (): EventData[] => {
  try {
    const raw = localStorage.getItem('zenvy_attended_events');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const useEventsStore = create<EventsState>((set, get) => ({
  savedEvents: loadSaved(),
  attendedEvents: loadAttended(),

  saveEvent: (event) => {
    const updated = [...get().savedEvents.filter(e => e.id !== event.id), event];
    localStorage.setItem('zenvy_saved_events', JSON.stringify(updated));
    set({ savedEvents: updated });
  },

  unsaveEvent: (id) => {
    const updated = get().savedEvents.filter(e => e.id !== id);
    localStorage.setItem('zenvy_saved_events', JSON.stringify(updated));
    set({ savedEvents: updated });
  },

  isSaved: (id) => get().savedEvents.some(e => e.id === id),

  markAttended: (event) => {
    if (get().attendedEvents.some(e => e.id === event.id)) return;
    const updated = [event, ...get().attendedEvents];
    localStorage.setItem('zenvy_attended_events', JSON.stringify(updated));
    set({ attendedEvents: updated });
  },
}));
