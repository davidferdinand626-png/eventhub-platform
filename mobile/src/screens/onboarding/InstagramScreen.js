import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../theme/colors';
import { updateMe } from '../../services/api';

export default function InstagramScreen({ navigation }) {
  const [handle, setHandle] = useState('');
  const [loading, setLoading] = useState(false);

  const handleContinue = async () => {
    if (handle.trim()) {
      setLoading(true);
      try {
        await updateMe({
          instagram_handle: handle.replace('@', '').trim(),
          instagram_connected: true,
        });
      } catch {}
      setLoading(false);
    }
    navigation.replace('Main');
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0a0a0f', '#0d0d1a']} style={StyleSheet.absoluteFill} />

      <View style={styles.stepRow}>
        <Text style={styles.stepText}>3 of 3 · Instagram</Text>
        <View style={styles.dots}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={[styles.dot, i === 2 && styles.dotActive]} />
          ))}
        </View>
      </View>

      <View style={styles.igBadge}>
        <LinearGradient
          colors={['#f09433', '#e6683c', '#dc2743', '#cc2366', '#bc1888']}
          style={styles.igIcon}
          start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }}
        >
          <Text style={{ fontSize: 22 }}>📸</Text>
        </LinearGradient>
      </View>

      <Text style={styles.heading}>Link your Instagram</Text>
      <Text style={styles.sub}>
        Your Instagram handle shows on your profile and helps hosts and attendees recognise you.
      </Text>

      <View style={styles.inputRow}>
        <Text style={styles.at}>@</Text>
        <TextInput
          style={styles.input}
          value={handle}
          onChangeText={(v) => setHandle(v.replace('@', ''))}
          placeholder="your_handle"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={handleContinue}
        />
      </View>

      <TouchableOpacity style={styles.cta} onPress={handleContinue} disabled={loading}>
        {loading
          ? <ActivityIndicator color={colors.bg} />
          : <Text style={styles.ctaText}>{handle.trim() ? 'Link & continue' : 'Skip'}</Text>
        }
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 24, paddingTop: 60 },
  stepRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 40 },
  stepText: { fontSize: 11, color: colors.textMuted, letterSpacing: 0.5 },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border },
  dotActive: { backgroundColor: colors.lime, width: 20, borderRadius: 3 },
  igBadge: { width: 72, height: 72, borderRadius: 20, overflow: 'hidden', marginBottom: 28 },
  igIcon: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  heading: { fontSize: 26, fontWeight: '700', color: colors.textPrimary, marginBottom: 10 },
  sub: { fontSize: 13, color: colors.textMuted, lineHeight: 20, marginBottom: 28 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  at: { fontSize: 18, color: colors.textMuted, marginRight: 4 },
  input: { flex: 1, padding: 16, fontSize: 16, color: colors.textPrimary },
  cta: {
    backgroundColor: colors.lime,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  ctaText: { fontSize: 15, fontWeight: '700', color: colors.bg },
});
