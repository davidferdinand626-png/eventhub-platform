import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Share2, Calendar, MapPin, Bookmark, Users, ExternalLink } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { cn } from '../lib/utils';
import { useEventsStore } from '../store/events.store';

import { motion } from 'motion/react';

export const EventDetailScreen = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { saveEvent, unsaveEvent, isSaved: checkSaved } = useEventsStore();

  const [isGoing, setIsGoing] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);

  // ... mock event ...
  const event = {
    title: "Amapiano Night: Dar Edition",
    venue: "Elements, Masaki",
    address: "Haile Selassie Rd, Masaki, Dar es Salaam",
    date: "Saturday, 14 Jun",
    time: "9:00 PM — Late",
    price: "TZS 20,000",
    image: "https://images.unsplash.com/photo-1570872626485-d8ffea69f463?q=80&w=1200",
    description: "The biggest Amapiano experience returns to Masaki. Join us for a night of deep bass, soulful melodies, and the best vibes in the city. DJ line-up featuring the finest local and international talent.",
    category: "Nightlife",
    status: "Tonight",
    organiser: {
      id: 'h1',
      name: "Elements Dar",
      image: "https://images.unsplash.com/photo-1560067174-c5a3a8f37060?q=80&w=200",
      followers: 1240
    },
    rsvpCount: 142,
    goingAvatars: [
      'https://i.pravatar.cc/150?u=1',
      'https://i.pravatar.cc/150?u=2',
      'https://i.pravatar.cc/150?u=3',
      'https://i.pravatar.cc/150?u=4'
    ]
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { type: 'spring', damping: 25, stiffness: 200 }
    }
  };

  return (
    <div className="min-h-screen bg-brand-background pb-40">
      {/* Hero Section */}
      <motion.div 
        initial={{ scale: 1.1, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="relative h-[450px] w-full overflow-hidden"
      >
        <motion.img 
          src={event.image} 
          alt={event.title} 
          className="w-full h-full object-cover grayscale-[20%] hover:grayscale-0 transition-all duration-1000" 
          referrerPolicy="no-referrer" 
          style={{ y: '0%' }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-background via-black/20 to-transparent" />
        
        <div className="absolute top-10 left-6 right-6 flex items-center justify-between">
          <motion.button 
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate(-1)} 
            className="w-12 h-12 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center text-white z-10 hover:bg-brand-accent hover:text-black transition-all"
          >
            <ChevronLeft className="w-6 h-6" />
          </motion.button>

          <motion.button 
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="w-12 h-12 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center text-white z-10 hover:bg-brand-accent hover:text-black transition-all"
          >
            <Share2 className="w-5 h-5" />
          </motion.button>
        </div>

        <div className="absolute bottom-6 left-6">
          <Badge label={event.status} variant="live" size="md" />
        </div>
      </motion.div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="px-6 pt-8"
      >
        <motion.h1 variants={itemVariants} className="text-5xl text-artistic-display text-brand-text-primary uppercase mb-3 leading-none">{event.title}</motion.h1>
        <motion.div variants={itemVariants} className="flex items-center gap-2">
            <MapPin className="w-3 h-3 text-brand-text-muted" />
            <p className="text-[12px] font-bold text-brand-text-secondary uppercase tracking-tighter">{event.venue} — Masaki, Dar es Salaam</p>
        </motion.div>
        
        <motion.div variants={itemVariants} className="flex items-center gap-4 mt-10 p-7 bg-brand-surface/40 backdrop-blur-md border border-brand-border rounded-[2.5rem] shadow-accent-glow/5 transition-all hover:border-brand-accent/30">
          <div className="w-14 h-14 rounded-3xl bg-brand-accent-dim flex items-center justify-center border border-brand-accent/20">
            <Calendar className="w-7 h-7 text-brand-accent" />
          </div>
          <div>
            <p className="text-[10px] font-black text-brand-text-muted uppercase tracking-[0.2em] mb-1">When</p>
            <p className="text-[16px] font-black text-brand-text-primary uppercase italic tracking-tighter">{event.date} @ {event.time}</p>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="flex items-center justify-between mt-5 p-7 bg-brand-surface/40 backdrop-blur-md border border-brand-border rounded-[2.5rem]">
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-brand-text-muted uppercase tracking-[0.2em] mb-1">Entry Fee</span>
            <span className="text-2xl font-black text-brand-accent italic">{event.price}</span>
          </div>
          <Button 
            label={isGoing ? "Going ✓" : "Book Spot"} 
            onClick={() => setIsGoing(!isGoing)}
            variant={isGoing ? "secondary" : "primary"}
            className="px-10 h-14 text-sm"
          />
        </motion.div>

        <motion.div variants={itemVariants} className="flex px-0 gap-3 mt-10">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              const eventAsData = {
                id: id ?? '0',
                title: event.title,
                venue: event.venue,
                time: `${event.date} · ${event.time}`,
                category: event.category,
                image: event.image,
                status: 'upcoming' as const,
                statusLabel: event.status,
                rsvpCount: event.rsvpCount,
              };
              checkSaved(id ?? '0') ? unsaveEvent(id ?? '0') : saveEvent(eventAsData);
            }}
            className={cn(
              'flex-1 h-16 rounded-[2rem] border flex items-center justify-center gap-3 transition-all font-black uppercase text-[11px] tracking-widest',
              checkSaved(id ?? '0') ? 'border-brand-accent bg-brand-accent text-black shadow-accent-glow' : 'border-brand-border bg-brand-surface/20 text-brand-text-primary'
            )}
          >
            <Bookmark className={cn('w-5 h-5', checkSaved(id ?? '0') ? 'fill-black' : 'text-brand-text-muted')} />
            {checkSaved(id ?? '0') ? 'Saved to wish' : 'Save for later'}
          </motion.button>
        </motion.div>

        {/* Organiser */}
        <motion.div variants={itemVariants} className="my-14 p-7 bg-brand-surface-elevated/40 backdrop-blur-md border border-brand-border rounded-[2.5rem] flex items-center justify-between group cursor-pointer hover:border-brand-accent/30 transition-all">
          <div className="flex items-center gap-4">
            <div className="p-1 border-2 border-brand-accent rounded-full">
              <Avatar uri={event.organiser.image} name={event.organiser.name} size="md" />
            </div>
            <div>
              <h4 className="text-[15px] font-black text-brand-text-primary uppercase tracking-tighter">{event.organiser.name}</h4>
              <p className="text-[10px] font-bold text-brand-text-muted mt-0.5 uppercase tracking-tight">{event.organiser.followers} FOLLOWERS</p>
            </div>
          </div>
          <Button 
            label={isFollowing ? "Following" : "Follow"} 
            size="sm" 
            variant="secondary"
            onClick={() => setIsFollowing(!isFollowing)}
            className="px-6"
          />
        </motion.div>

        {/* Details */}
        <div className="space-y-14">
          <motion.div variants={itemVariants}>
            <h5 className="text-[11px] font-black text-brand-accent uppercase tracking-[0.3em] mb-5">The Experience</h5>
            <p className="text-lg text-brand-text-secondary leading-relaxed italic font-medium">{event.description}</p>
          </motion.div>

          <motion.div variants={itemVariants} className="flex flex-wrap gap-3">
             {['👔 SMART CASUAL', '🔞 18+', '🌙 NIGHTLIFE', '🔥 HOT'].map(tag => (
               <div key={tag} className="px-5 py-2.5 bg-brand-surface/20 border border-brand-border rounded-xl text-[10px] font-black text-brand-text-muted uppercase tracking-widest">
                 {tag}
               </div>
             ))}
          </motion.div>

          <motion.div variants={itemVariants}>
            <h5 className="text-[11px] font-black text-brand-accent uppercase tracking-[0.3em] mb-5">Location</h5>
            <div className="p-1.5 bg-brand-border/30 rounded-[3rem] overflow-hidden">
              <motion.button 
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="w-full h-56 rounded-[2.5rem] bg-brand-surface/40 backdrop-blur-md border border-brand-border flex flex-col items-center justify-center gap-4 group transition-all hover:bg-brand-surface-elevated/60 relative overflow-hidden"
              >
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#C8FF57_1px,transparent_1px)] [background-size:24px_24px]" />
                <div className="w-14 h-14 rounded-2xl bg-brand-accent-dim flex items-center justify-center group-hover:scale-110 transition-transform border border-brand-accent/20">
                  <MapPin className="w-7 h-7 text-brand-accent" />
                </div>
                <div className="text-center z-10">
                  <h4 className="text-lg font-black text-brand-text-primary uppercase tracking-tighter">{event.venue}</h4>
                  <p className="text-[11px] font-bold text-brand-text-secondary uppercase tracking-widest mt-1 opacity-70">{event.address}</p>
                </div>
              </motion.button>
            </div>
          </motion.div>

          <motion.div variants={itemVariants}>
            <h5 className="text-[11px] font-black text-brand-accent uppercase tracking-[0.3em] mb-5">Attendees</h5>
            <div className="flex items-center gap-7 p-7 bg-brand-surface/40 backdrop-blur-md border border-brand-border rounded-[2.5rem]">
              <div className="flex -space-x-4">
                {event.goingAvatars.map((uri, idx) => (
                  <motion.div 
                    key={idx} 
                    initial={{ x: -10, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.5 + idx * 0.1 }}
                    className="ring-4 ring-brand-surface rounded-full overflow-hidden w-11 h-11 border-2 border-brand-accent"
                  >
                    <Avatar uri={uri} name="User" size="sm" className="w-full h-full" />
                  </motion.div>
                ))}
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-black text-brand-text-primary italic">+{event.rsvpCount}</span>
                <span className="text-[10px] font-black text-brand-text-muted uppercase tracking-widest">People attending</span>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Fixed Bottom Action */}
      <motion.div 
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ delay: 0.6, type: 'spring', damping: 25 }}
        className="fixed bottom-0 left-0 right-0 p-8 bg-brand-background/90 backdrop-blur-2xl border-t border-brand-border/10 z-30 md:left-24"
      >
        <Button label="Secure My Ticket" className="w-full h-16 text-xl font-black italic tracking-widest" fullWidth />
      </motion.div>
    </div>
  );
};
