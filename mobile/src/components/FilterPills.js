import React from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

const PILLS = [
  { key: null,        label: 'All' },
  { key: 'nightlife', label: 'Nightlife' },
  { key: 'music',     label: 'Music' },
  { key: 'food',      label: 'Food' },
  { key: 'art',       label: 'Art' },
  { key: 'sports',    label: 'Sports' },
  { key: 'outdoor',   label: 'Outdoor' },
  { key: 'campus',    label: 'Campus' },
  { key: 'tech',      label: 'Tech' },
];

export default function FilterPills({ active, onChange }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {PILLS.map((pill) => {
        const isActive = active === pill.key;
        return (
          <TouchableOpacity
            key={String(pill.key)}
            style={[styles.pill, isActive && styles.pillActive]}
            onPress={() => onChange(pill.key)}
            activeOpacity={0.8}
          >
            <Text style={[styles.label, isActive && styles.labelActive]}>{pill.label}</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: 16, gap: 8, paddingVertical: 6 },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'transparent',
  },
  pillActive: {
    backgroundColor: colors.lime,
    borderColor: colors.lime,
  },
  label: { fontSize: 12, fontWeight: '500', color: colors.textDim },
  labelActive: { color: colors.bg, fontWeight: '700' },
});
