import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SafeScreen } from '../../components/layout/SafeScreen';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

export const PhoneScreen = () => {
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length !== 9) return;
    setLoading(true);
    // Mimic API
    setTimeout(() => {
      setLoading(false);
      navigate(`/auth/otp?phone=255${phone}`);
    }, 1000);
  };

  return (
    <SafeScreen className="px-6 justify-between py-12">
      <div className="pt-12">
        <h1 className="text-[28px] font-bold text-brand-text-primary leading-tight">
          What's your number?
        </h1>
        <p className="text-[13px] text-brand-text-secondary mt-2 mb-10">
          We'll send you a code to verify your account.
        </p>

        <form onSubmit={handleSendCode}>
          <Input
            label="Phone Number"
            placeholder="712 345 678"
            prefix="🇹🇿 +255"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
            maxLength={9}
          />
        </form>
        
        <p className="text-[11px] text-brand-text-muted mt-2">
          Standard SMS rates may apply.
        </p>
      </div>

      <Button
        label="Send code"
        onClick={handleSendCode}
        disabled={phone.length !== 9}
        loading={loading}
        fullWidth
      />
    </SafeScreen>
  );
};
