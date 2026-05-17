import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SafeScreen } from '../../components/layout/SafeScreen';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../store/auth.store';

export const OTPScreen = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const phone = searchParams.get('phone');
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const [timer, setTimer] = useState(60);
  const setAuth = useAuthStore(state => state.setAuth);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleChange = (text: string, index: number) => {
    const newCode = [...code];
    newCode[index] = text.slice(-1);
    setCode(newCode);

    if (text && index < 5) {
      inputs.current[index + 1]?.focus();
    }
    
    if (newCode.every(digit => digit !== '') && newCode.join('').length === 6) {
      handleVerify(newCode.join(''));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (finalCode: string) => {
    // Check if this is a returning user (token already existed before this flow)
    const isReturning = !!localStorage.getItem('zenvy_token');
    setAuth({ name: 'Guest', phone }, 'mock_token');
    navigate(isReturning ? '/' : '/onboarding/location', { replace: true });
  };

  return (
    <SafeScreen className="px-6 py-12">
      <div className="pt-12">
        <h1 className="text-[28px] font-bold text-brand-text-primary leading-tight">Enter the code</h1>
        <p className="text-[13px] text-brand-text-secondary mt-2 mb-10">
          Sent to +{phone}
        </p>

        <div className="flex justify-between gap-2 mt-8">
          {code.map((digit, i) => (
            <input
              key={i}
              ref={(el) => (inputs.current[i] = el)}
              type="number"
              className="w-full aspect-[4/5] bg-brand-surface border border-brand-border rounded-xl text-center text-brand-text-primary text-[20px] font-bold focus:border-brand-accent outline-none"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(e.target.value, i)}
              onKeyDown={(e) => handleKeyDown(e, i)}
            />
          ))}
        </div>

        <div className="text-center mt-12">
          {timer > 0 ? (
            <span className="text-[13px] text-brand-text-secondary">Resend code in {timer}s</span>
          ) : (
            <button 
              className="text-[13px] text-brand-accent font-bold" 
              onClick={() => setTimer(60)}
            >
              Resend code
            </button>
          )}
        </div>
      </div>
    </SafeScreen>
  );
};
