import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ActivityIndicator, Alert, Pressable,
} from 'react-native';
import { colors } from '../../theme/colors';
import { verifyOTP, requestOTP } from '../../services/api';
import { useAuthStore } from '../../store/authStore';

const CODE_LENGTH = 6;

export default function OTPScreen({ route, navigation }) {
  const { phone } = route.params;
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(60);
  const inputRef = useRef(null);
  const { login } = useAuthStore();

  useEffect(() => {
    inputRef.current?.focus();
    const interval = setInterval(() => {
      setResendTimer((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (code.length === CODE_LENGTH) handleVerify();
  }, [code]);

  const handleVerify = async () => {
    if (loading || code.length < CODE_LENGTH) return;
    setLoading(true);
    try {
      const { token, user, is_new_user } = await verifyOTP(phone, code);
      await login(token, user);
      if (is_new_user || !user.onboarding_complete) {
        navigation.replace('Onboarding');
      } else {
        navigation.replace('Main');
      }
    } catch (err) {
      setCode('');
      Alert.alert('Invalid code', err?.response?.data?.error || 'The code is incorrect or expired. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendTimer > 0) return;
    try {
      await requestOTP(phone);
      setResendTimer(60);
      setCode('');
      Alert.alert('Sent!', 'A new code has been sent to your number.');
    } catch {
      Alert.alert('Error', 'Could not resend. Please try again.');
    }
  };

  const displayPhone = phone.replace(/(\+\d{3})(\d{3})(\d{3})(\d{3})/, '$1 $2 $3 $4');

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      <Text style={styles.heading}>Enter the code</Text>
      <Text style={styles.sub}>
        We sent a 6-digit code to{'\n'}
        <Text style={styles.phoneHighlight}>{displayPhone}</Text>
      </Text>

      {/* Hidden real input */}
      <TextInput
        ref={inputRef}
        value={code}
        onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, CODE_LENGTH))}
        keyboardType="number-pad"
        maxLength={CODE_LENGTH}
        style={styles.hiddenInput}
        caretHidden
      />

      {/* Visual boxes */}
      <Pressable style={styles.boxes} onPress={() => inputRef.current?.focus()}>
        {Array.from({ length: CODE_LENGTH }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.box,
              code.length === i && styles.boxActive,
              code.length > i && styles.boxFilled,
            ]}
          >
            <Text style={styles.boxDigit}>{code[i] || ''}</Text>
          </View>
        ))}
      </Pressable>

      <TouchableOpacity
        style={[styles.cta, (loading || code.length < CODE_LENGTH) && styles.ctaDisabled]}
        onPress={handleVerify}
        disabled={loading || code.length < CODE_LENGTH}
      >
        {loading
          ? <ActivityIndicator color={colors.bg} />
          : <Text style={styles.ctaText}>Verify</Text>
        }
      </TouchableOpacity>

      <TouchableOpacity onPress={handleResend} disabled={resendTimer > 0} style={styles.resend}>
        <Text style={[styles.resendText, resendTimer > 0 && styles.resendDim]}>
          {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend code'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: 24,
    paddingTop: 80,
  },
  back: { marginBottom: 32 },
  backText: { fontSize: 15, color: colors.textMuted },
  heading: { fontSize: 26, fontWeight: '700', color: colors.textPrimary, marginBottom: 8 },
  sub: { fontSize: 14, color: colors.textMuted, marginBottom: 36, lineHeight: 22 },
  phoneHighlight: { color: colors.textPrimary, fontWeight: '600' },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: 1,
    height: 1,
  },
  boxes: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 32,
  },
  box: {
    flex: 1,
    height: 56,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxActive: {
    borderColor: colors.lime,
    backgroundColor: colors.limeDim,
  },
  boxFilled: {
    borderColor: colors.textDim,
  },
  boxDigit: { fontSize: 22, fontWeight: '700', color: colors.textPrimary },
  cta: {
    backgroundColor: colors.lime,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  ctaDisabled: { opacity: 0.4 },
  ctaText: { fontSize: 15, fontWeight: '700', color: colors.bg },
  resend: { marginTop: 20, alignItems: 'center' },
  resendText: { fontSize: 14, color: colors.lime, fontWeight: '500' },
  resendDim: { color: colors.textMuted },
});
