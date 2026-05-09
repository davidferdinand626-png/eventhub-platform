import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../theme/colors';
import { useLocationStore } from '../../store/locationStore';

export default function LocationScreen({ navigation }) {
  const { requestAndFetch, permissionStatus } = useLocationStore();

  const handleAllow = async () => {
    await requestAndFetch();
    navigation.navigate('Interests');
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0a0a0f', '#0d0d1a']} style={StyleSheet.absoluteFill} />

      <View style={styles.stepRow}>
        <Text style={styles.stepText}>1 of 3</Text>
        <View style={styles.dots}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={[styles.dot, i === 0 && styles.dotActive]} />
          ))}
        </View>
      </View>

      <View style={styles.iconWrap}>
        <Text style={styles.icon}>📍</Text>
      </View>

      <Text style={styles.heading}>Where are you?</Text>
      <Text style={styles.sub}>
        Zenvy uses your location to surface events happening right around you — rooftops, live sets, pop-ups, all within reach.
      </Text>

      <TouchableOpacity style={styles.cta} onPress={handleAllow}>
        <Text style={styles.ctaText}>Allow location</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Interests')} style={styles.skip}>
        <Text style={styles.skipText}>Skip for now</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: 24,
    paddingTop: 60,
    alignItems: 'center',
  },
  stepRow: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 48 },
  stepText: { fontSize: 11, color: colors.textMuted, letterSpacing: 0.5 },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border },
  dotActive: { backgroundColor: colors.lime, width: 20, borderRadius: 3 },
  iconWrap: {
    width: 90,
    height: 90,
    borderRadius: 24,
    backgroundColor: colors.limeDim,
    borderWidth: 1,
    borderColor: colors.limeBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  icon: { fontSize: 40 },
  heading: { fontSize: 28, fontWeight: '700', color: colors.textPrimary, marginBottom: 14, textAlign: 'center' },
  sub: { fontSize: 14, color: colors.textMuted, textAlign: 'center', lineHeight: 22, marginBottom: 48 },
  cta: {
    width: '100%',
    backgroundColor: colors.lime,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 14,
  },
  ctaText: { fontSize: 15, fontWeight: '700', color: colors.bg },
  skip: { padding: 8 },
  skipText: { fontSize: 14, color: colors.textMuted },
});
