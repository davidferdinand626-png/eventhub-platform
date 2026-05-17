import React, { useState, useEffect } from 'react';
import { useNavigate, useBlocker } from 'react-router-dom';
import { X, ArrowLeft, Camera, MapIcon, AlertTriangle } from 'lucide-react';
import { SafeScreen } from '../components/layout/SafeScreen';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '../lib/utils';

const CATEGORIES = ['Nightlife', 'Music', 'Food', 'Art', 'Sports', 'Campus', 'Outdoor', 'Tech'];

export const CreateEventScreen = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    description: '',
    date: '',
    startTime: '',
    venue: '',
    price: '',
    image: null as string | null,
  });

  const isDirty = formData.title !== '' || 
                  formData.category !== '' || 
                  formData.description !== '' || 
                  formData.date !== '' || 
                  formData.startTime !== '' || 
                  formData.venue !== '' || 
                  formData.price !== '' || 
                  formData.image !== null;

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty && currentLocation.pathname !== nextLocation.pathname
  );

  useEffect(() => {
    if (blocker.state === "blocked") {
      setShowConfirmModal(true);
    }
  }, [blocker.state]);

  const handleConfirmExit = () => {
    if (blocker.state === "blocked") {
      blocker.proceed();
    }
    setShowConfirmModal(false);
  };

  const handleCancelExit = () => {
    if (blocker.state === "blocked") {
      blocker.reset();
    }
    setShowConfirmModal(false);
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      if (isDirty) {
        setShowConfirmModal(true);
      } else {
        navigate(-1);
      }
    }
  };

  const updateForm = (key: keyof typeof formData, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
    else handlePublish();
  };

  const handlePublish = async () => {
    setLoading(true);
    // Mimic real API call
    setTimeout(() => {
      setLoading(false);
      // Reset dirty state if we're technically finished, 
      // though navigate will trigger blocker if we don't reset form or proceed
      setFormData({
        title: '', category: '', description: '', date: '', 
        startTime: '', venue: '', price: '', image: null 
      });
      navigate('/profile');
    }, 1500);
  };

  return (
    <SafeScreen className="flex flex-col h-full bg-brand-background pt-10">
      <AnimatePresence>
        {showConfirmModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={handleCancelExit}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-sm bg-brand-surface-elevated border border-brand-border rounded-[2.5rem] p-8 shadow-2xl overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-brand-accent" />
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-brand-accent/10 flex items-center justify-center mb-6">
                  <AlertTriangle className="w-8 h-8 text-brand-accent" />
                </div>
                <h3 className="text-2xl font-black text-brand-text-primary uppercase tracking-tight mb-2">Unsaved Progress</h3>
                <p className="text-sm text-brand-text-secondary leading-relaxed mb-8">
                  You have unsaved changes. Are you sure you want to discard this event draft?
                </p>
                <div className="flex flex-col w-full gap-3">
                  <Button 
                    label="Continue Editing" 
                    variant="primary" 
                    onClick={handleCancelExit}
                    fullWidth
                  />
                  <button 
                    onClick={handleConfirmExit}
                    className="h-12 text-[11px] font-black text-brand-text-muted uppercase tracking-[0.2em] hover:text-red-400 transition-colors"
                  >
                    Discard Changes
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between px-6 pb-6">
        <motion.button 
          whileTap={{ scale: 0.9 }}
          onClick={handleBack}
        >
          {step > 1 ? <ArrowLeft className="w-6 h-6 text-brand-text-primary" /> : <X className="w-6 h-6 text-brand-text-primary" />}
        </motion.button>
        <span className="text-xl font-black text-brand-text-primary uppercase tracking-tighter">Post Event</span>
        <div className="w-6 h-6" />
      </div>

      <div className="flex justify-center gap-2 px-6 my-2">
        {[1, 2, 3, 4].map((i) => (
          <div 
            key={i} 
            className={cn(
              'h-1.5 rounded-full transition-all duration-500',
              step >= i ? 'w-8 bg-brand-accent shadow-accent-glow' : 'w-4 bg-brand-border'
            )} 
          />
        ))}
      </div>

      <div className="flex-1 px-6 pt-10 pb-32">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            {step === 1 && (
              <div>
                <h2 className="text-4xl text-artistic-display text-brand-text-primary mb-10 uppercase">The basics</h2>
                <Input 
                  label="Event Name" 
                  placeholder="e.g. Amapiano Night" 
                  value={formData.title} 
                  onChange={(e) => updateForm('title', e.target.value)}
                />
                <div className="mt-8 mb-8">
                  <label className="text-[11px] font-black text-brand-accent block mb-4 uppercase tracking-widest">Category</label>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map(cat => (
                      <button 
                        key={cat} 
                        onClick={() => updateForm('category', cat)}
                        className={cn(
                          'px-5 py-2.5 rounded-xl border text-[11px] font-bold transition-all uppercase tracking-tight',
                          formData.category === cat 
                            ? 'bg-brand-accent border-brand-accent text-black shadow-accent-glow' 
                            : 'bg-brand-surface border-brand-border text-brand-text-secondary hover:text-brand-text-primary'
                        )}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
                <Input 
                  label="Description" 
                  placeholder="What should people expect?" 
                  multiline 
                  value={formData.description} 
                  onChange={(e) => updateForm('description', e.target.value)}
                />
              </div>
            )}

            {step === 2 && (
              <div>
                <h2 className="text-4xl text-artistic-display text-brand-text-primary mb-10 uppercase">When?</h2>
                <div className="mb-6">
                  <label className="text-[11px] font-black text-brand-accent block mb-3 uppercase tracking-widest">Date</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => updateForm('date', e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full h-14 bg-brand-surface border border-brand-border rounded-2xl px-5 text-brand-text-primary text-[15px] font-bold outline-none focus:border-brand-accent transition-colors [color-scheme:dark]"
                  />
                </div>
                <div className="mb-6">
                  <label className="text-[11px] font-black text-brand-accent block mb-3 uppercase tracking-widest">Start Time</label>
                  <input
                    type="time"
                    value={formData.startTime}
                    onChange={(e) => updateForm('startTime', e.target.value)}
                    className="w-full h-14 bg-brand-surface border border-brand-border rounded-2xl px-5 text-brand-text-primary text-[15px] font-bold outline-none focus:border-brand-accent transition-colors [color-scheme:dark]"
                  />
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h2 className="text-4xl text-artistic-display text-brand-text-primary mb-10 uppercase">Where?</h2>
                <Input 
                  label="Venue Name" 
                  placeholder="Elements, Masaki" 
                  value={formData.venue} 
                  onChange={(e) => updateForm('venue', e.target.value)}
                />
                <div className="h-48 bg-brand-surface rounded-[2rem] border-2 border-dashed border-brand-border flex flex-col items-center justify-center gap-3 relative overflow-hidden">
                  <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#C8FF57_1px,transparent_1px)] [background-size:20px_20px]" />
                  <MapIcon className="w-10 h-10 text-brand-text-muted" />
                  <span className="text-[11px] font-black text-brand-text-muted uppercase tracking-widest">Pin Location Info</span>
                </div>
              </div>
            )}

            {step === 4 && (
              <div>
                <h2 className="text-4xl text-artistic-display text-brand-text-primary mb-10 uppercase">Final details</h2>
                <button className="w-full aspect-video bg-brand-surface border-2 border-dashed border-brand-border rounded-[2rem] flex flex-col items-center justify-center gap-3 mb-10 group hover:border-brand-accent transition-all relative overflow-hidden">
                  <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#C8FF57_1px,transparent_1px)] [background-size:20px_20px]" />
                  <div className="w-14 h-14 rounded-2xl bg-brand-accent-dim flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Camera className="w-7 h-7 text-brand-accent" />
                  </div>
                  <span className="text-[11px] font-black text-brand-accent uppercase tracking-[0.2em]">Add Media</span>
                </button>
                <Input 
                  label="Entry Price (TZS)" 
                  placeholder="20,000" 
                  type="number"
                  value={formData.price} 
                  onChange={(e) => updateForm('price', e.target.value)}
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-8 bg-brand-background/80 backdrop-blur-xl border-t border-brand-border/10 z-40 md:left-24">
        <Button 
          label={step === 4 ? "Publish to Zenvy" : "Continue"} 
          onClick={handleNext} 
          loading={loading}
          fullWidth 
          className="h-16 text-lg"
        />
      </div>
    </SafeScreen>
  );
};
