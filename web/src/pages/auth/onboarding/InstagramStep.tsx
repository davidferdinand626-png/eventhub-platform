import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Instagram } from 'lucide-react';
import { SafeScreen } from '../../../components/layout/SafeScreen';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';

export const InstagramStep = () => {
  const navigate = useNavigate();
  const [handle, setHandle] = useState('');

  const finish = () => {
    navigate('/');
  };

  return (
    <SafeScreen className="px-6 justify-between py-12">
      <div className="pt-4">
        <div className="flex gap-2 justify-center mb-16">
          <div className="w-2 h-2 rounded-full bg-brand-accent" />
          <div className="w-2 h-2 rounded-full bg-brand-accent" />
          <div className="w-5 h-2 rounded-full bg-brand-accent transition-all" />
        </div>

        <div className="flex flex-col">
          <Instagram className="w-16 h-16 text-brand-text-primary mb-8" />
          <h2 className="text-[28px] font-bold text-brand-text-primary leading-tight">Link your Instagram?</h2>
          <p className="text-[13px] text-brand-text-secondary mt-2 mb-10">
            Your handle shows on your Zenvy profile to help people find you.
          </p>

          <Input 
            label="Instagram Handle" 
            placeholder="username" 
            prefix="@"
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
          />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <Button label="Add Instagram" onClick={finish} fullWidth />
        <Button 
          label="Skip for now" 
          variant="ghost" 
          onClick={finish} 
          fullWidth 
        />
      </div>
    </SafeScreen>
  );
};
