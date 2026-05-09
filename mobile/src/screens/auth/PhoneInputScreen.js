import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../theme/colors';
import { requestOTP } from '../../services/api';

const COUNTRY_CODES = [
  { code: '+255', flag: '🇹🇿', label: 'TZ' },
  { code: '+254', flag: '🇰🇪', label: 'KE' },
  { code: '+256', flag: '🇺🇬', label: 'UG' },
  { code: '+250', flag: '🇷🇼', label: 'RW' },
];

export default function PhoneInputScreen({ navigation }) {
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState(COUNTRY_CODES[0]);
  const [loading, setLoading] = useState(false);
  const [showCodes, setShowCodes] = useState(false);
  const inputRef = useRef(null);

  const handleContinue = async () => {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length < 9) {
      Alert.alert('Enter a valid phone number');
      return;
    }

    setLoading(true);
    try {
      const fullNumber = `${country.code}${cleaned.startsWith('0') ? cleaned.slice(1) : cleaned}`;
      await requestOTP(fullNumber);
      navigation.navigate('OTP', { phone: fullNumber });
    } catch (err) {
      Alert.alert('Error', err?.response?.data?.error || 'Could not send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <LinearGradient colors={['#0a0a0f', '#0d0d1a']} style={StyleSheet.absoluteFill} />

        {/* Logo */}
        <View style={styles.logoWrap}>
          <Text style={styles.logo}>zen<Text style={styles.logoAccent}>vy</Text></Text>
        </View>

        <Text style={styles.heading}>What's your number?</Text>
        <Text style={styles.sub}>We'll send a one-time code to verify it's you. No passwords.</Text>

        {/* Phone input row */}
        <View style={styles.inputRow}>
          <TouchableOpacity style={styles.countryBtn} onPress={() => setShowCodes(!showCodes)}>
            <Text style={styles.flag}>{country.flag}</Text>
            <Text style={styles.countryCode}>{country.code}</Text>
            <Text style={styles.chevron}>▾</Text>
          </TouchableOpacity>

          <TextInput
            ref={inputRef}
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="07XX XXX XXX"
            placeholderTextColor={colors.textMuted}
            keyboardType="phone-pad"
            maxLength={13}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={handleContinue}
          />
        </View>

        {/* Country code picker */}
        {showCodes && (
          <View style={styles.dropdown}>
            {COUNTRY_CODES.map((c) => (
              <TouchableOpacity
                key={c.code}
                style={styles.dropdownItem}
                onPress={() => { setCountry(c); setShowCodes(false); }}
              >
                <Text style={styles.flag}>{c.flag}</Text>
                <Text style={styles.dropdownLabel}>{c.label} {c.code}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <TouchableOpacity
          style={[styles.cta, (loading || phone.length < 9) && styles.ctaDisabled]}
          onPress={handleContinue}
          disabled={loading || phone.replace(/\D/g, '').length < 9}
          activeOpacity={0.85}
        >
          {loading
            ? <ActivityIndicator color={colors.bg} />
            : <Text style={styles.ctaText}>Send code</Text>
          }
        </TouchableOpacity>

        <Text style={styles.disclaimer}>
          By continuing you agree to our Terms of Service and Privacy Policy.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: 24,
    paddingTop: 80,
    paddingBottom: 40,
  },
  logoWrap: { alignItems: 'center', marginBottom: 48 },
  logo: { fontSize: 36, color: colors.textPrimary, fontWeight: '300', letterSpacing: -1, fontStyle: 'italic' },
  logoAccent: { color: colors.lime },
  heading: { fontSize: 24, fontWeight: '700', color: colors.textPrimary, marginBottom: 8 },
  sub: { fontSize: 14, color: colors.textMuted, marginBottom: 32, lineHeight: 20 },
  inputRow: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: colors.surface,
    marginBottom: 12,
    overflow: 'hidden',
  },
  countryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    gap: 4,
  },
  flag: { fontSize: 18 },
  countryCode: { fontSize: 13, color: colors.textPrimary, fontWeight: '500' },
  chevron: { fontSize: 10, color: colors.textMuted },
  input: {
    flex: 1,
    padding: 16,
    fontSize: 17,
    color: colors.textPrimary,
    letterSpacing: 1,
  },
  dropdown: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dropdownLabel: { fontSize: 14, color: colors.textPrimary },
  cta: {
    backgroundColor: colors.lime,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  ctaDisabled: { opacity: 0.4 },
  ctaText: { fontSize: 15, fontWeight: '700', color: colors.bg },
  disclaimer: { fontSize: 11, color: colors.textMuted, textAlign: 'center', marginTop: 24, lineHeight: 16 },
});
