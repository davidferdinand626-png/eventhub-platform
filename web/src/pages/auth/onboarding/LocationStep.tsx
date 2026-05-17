import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { SafeScreen } from '../../../components/layout/SafeScreen';
import { Button } from '../../../components/ui/Button';

export const LocationStep = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleAllowLocation = () => {
    setLoading(true);
    // Request browser permission
    navigator.geolocation.getCurrentPosition(
      () => {
        setLoading(false);
        navigate('/onboarding/interests');
      },
      () => {
        setLoading(false);
        navigate('/onboarding/interests');
      }
    );
  };

  return (
    <SafeScreen className="px-6 justify-between py-12">
      <div className="flex flex-col items-center">
        <div className="flex gap-2 justify-center mt-4 mb-20">
          <div className="w-5 h-2 rounded-full bg-brand-accent transition-all" />
          <div className="w-2 h-2 rounded-full bg-brand-border" />
          <div className="w-2 h-2 rounded-full bg-brand-border" />
        </div>

        <div className="flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-full bg-brand-accent/10 flex items-center justify-center mb-10">
            <MapPin className="w-10 h-10 text-brand-accent" />
          </div>
          <h2 className="text-[28px] font-bold text-brand-text-primary">Where are you?</h2>
          <p className="text-[13px] text-brand-text-secondary mt-2 px-8">
            So we can show events happening near you right now.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <Button 
          label="Allow location" 
          onClick={handleAllowLocation} 
          loading={loading} 
          fullWidth 
        />
        <Button 
          label="Set manually" 
          variant="ghost" 
          onClick={() => navigate('/onboarding/interests')} 
          fullWidth 
        />
      </div>
    </SafeScreen>
  );
};
