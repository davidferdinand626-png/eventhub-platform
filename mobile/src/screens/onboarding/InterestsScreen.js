import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, categoryColor } from '../../theme/colors';
import { updateInterests } from '../../services/api';
import { useLocationStore } from '../../store/locationStore';

const INTERESTS = [
  { key: 'nightlife', label: 'Nightlife', icon: '🌙' },
  { key: 'music',     label: 'Live music', icon: '🎵' },
  { key: 'food',      label: 'Food events', icon: '🍴' },
  { key: 'art',       label: 'Art & culture', icon: '🎨' },
  { key: 'sports',    label: 'Sports', icon: '⚽' },
  { key: 'outdoor',   label: 'Outdoor', icon: '🌿' },
  { key: 'campus',    label: 'Campus', icon: '🎓' },
  { key: 'tech',      label: 'Tech events', icon: '💻' },
];

export default function InterestsScreen({ navigation }) {
  const [selected, setSelected] = useState(['nightlife', 'music']);
  const [loading, setLoading] = useState(false);
  const { coords } = useLocationStore();

  const toggle = (key) => {
    setSelected((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleContinue = async () => {
    setLoading(true);
    try {
      await updateInterests(selected);
      navigation.navigate('Instagram');
    } catch {
      navigation.navigate('Instagram');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0a0a0f', '#0d0d1a']} style={StyleSheet.absoluteFill} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.stepRow}>
          <Text style={styles.stepText}>2 of 3 · Interests</Text>
          <View style={styles.dots}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={[styles.dot, i === 1 && styles.dotActive]} />
            ))}
          </View>
        </View>

        <Text style={styles.heading}>What kind of{'\n'}nights do you like?</Text>
        <Text style={styles.sub}>We'll show you what fits. Pick as many as you want.</Text>

        {/* Location pill */}
        <View style={styles.locPill}>
          <Text style={{ fontSize: 14, color: colors.lime }}>📍</Text>
          <View>
            <Text style={styles.locLabel}>Detected location</Text>
            <Text style={styles.locCity}>
              {coords ? `${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)}` : 'Dar es Salaam, TZ'}
            </Text>
          </View>
        </View>

        {/* Grid */}
        <View style={styles.grid}>
          {INTERESTS.map((item) => {
            const isSelected = selected.includes(item.key);
            return (
              <TouchableOpacity
                key={item.key}
                style={[styles.chip, isSelected && styles.chipSelected]}
                onPress={() => toggle(item.key)}
                activeOpacity={0.8}
              >
                <Text style={[styles.chipIcon, { color: isSelected ? categoryColor[item.key] : categoryColor[item.key] + '99' }]}>
                  {item.icon}
                </Text>
                <Text style={[styles.chipLabel, isSelected && styles.chipLabelSelected]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          style={[styles.cta, selected.length === 0 && styles.ctaDisabled]}
          onPress={handleContinue}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color={colors.bg} />
            : <Text style={styles.ctaText}>Find my events</Text>
          }
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 40 },
  stepRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  stepText: { fontSize: 11, color: colors.textMuted, letterSpacing: 0.5 },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border },
  dotActive: { backgroundColor: colors.lime, width: 20, borderRadius: 3 },
  heading: { fontSize: 26, fontWeight: '700', color: colors.textPrimary, marginBottom: 8, lineHeight: 34 },
  sub: { fontSize: 13, color: colors.textMuted, marginBottom: 20, lineHeight: 20 },
  locPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 10,
    marginBottom: 20,
  },
  locLabel: { fontSize: 10, color: colors.textMuted },
  locCity: { fontSize: 12, fontWeight: '600', color: colors.textPrimary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 28 },
  chip: {
    width: '47%',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
  },
  chipSelected: { borderColor: colors.lime, backgroundColor: `${colors.lime}12` },
  chipIcon: { fontSize: 22, marginBottom: 6 },
  chipLabel: { fontSize: 12, fontWeight: '500', color: colors.textPrimary },
  chipLabelSelected: { color: colors.textPrimary, fontWeight: '600' },
  cta: {
    backgroundColor: colors.lime,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  ctaDisabled: { opacity: 0.5 },
  ctaText: { fontSize: 15, fontWeight: '700', color: colors.bg },
});
