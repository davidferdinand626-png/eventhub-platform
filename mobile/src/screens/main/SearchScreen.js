import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  FlatList, ActivityIndicator, ScrollView,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { colors, categoryColor } from '../../theme/colors';
import { searchEvents } from '../../services/api';
import { useLocationStore } from '../../store/locationStore';
import EventCard from '../../components/EventCard';

const DATES = [
  { key: null,        label: 'Any time' },
  { key: 'tonight',  label: 'Tonight' },
  { key: 'weekend',  label: 'Weekend' },
  { key: 'this_week',label: 'This week' },
];

const CATEGORIES = [
  { key: null,        label: 'All', icon: '✨' },
  { key: 'nightlife', label: 'Nightlife', icon: '🌙' },
  { key: 'music',     label: 'Music', icon: '🎵' },
  { key: 'food',      label: 'Food', icon: '🍴' },
  { key: 'art',       label: 'Art', icon: '🎨' },
  { key: 'sports',    label: 'Sports', icon: '⚽' },
  { key: 'outdoor',   label: 'Outdoor', icon: '🌿' },
  { key: 'tech',      label: 'Tech', icon: '💻' },
];

export default function SearchScreen({ navigation }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(null);
  const [dateFilter, setDateFilter] = useState(null);
  const [freeOnly, setFreeOnly] = useState(false);
  const { getCoords } = useLocationStore();
  const coords = getCoords();

  const searchQuery = useQuery({
    queryKey: ['search', query, category, dateFilter, freeOnly],
    queryFn: () =>
      searchEvents({
        q: query || undefined,
        category: category || undefined,
        date_filter: dateFilter || undefined,
        free_only: freeOnly || undefined,
        lat: coords.lat,
        lng: coords.lng,
      }),
    enabled: !!(query || category || dateFilter || freeOnly),
  });

  const results = searchQuery.data || [];

  return (
    <View style={styles.container}>
      {/* Search bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.inputWrap}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.input}
            value={query}
            onChangeText={setQuery}
            placeholder="Search events..."
            placeholderTextColor={colors.textMuted}
            autoFocus
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            {/* Date filters */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills}>
              {DATES.map((d) => (
                <TouchableOpacity
                  key={String(d.key)}
                  style={[styles.pill, dateFilter === d.key && styles.pillActive]}
                  onPress={() => setDateFilter(d.key)}
                >
                  <Text style={[styles.pillText, dateFilter === d.key && styles.pillTextActive]}>{d.label}</Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                style={[styles.pill, freeOnly && styles.pillFree]}
                onPress={() => setFreeOnly(!freeOnly)}
              >
                <Text style={[styles.pillText, freeOnly && styles.pillTextActive]}>Free only</Text>
              </TouchableOpacity>
            </ScrollView>

            {/* Category grid */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
              {CATEGORIES.map((c) => (
                <TouchableOpacity
                  key={String(c.key)}
                  style={[styles.catChip, category === c.key && styles.catChipActive]}
                  onPress={() => setCategory(c.key)}
                >
                  <Text style={styles.catIcon}>{c.icon}</Text>
                  <Text style={[styles.catLabel, category === c.key && { color: colors.lime }]}>{c.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Results header */}
            {(query || category || dateFilter || freeOnly) && (
              <Text style={styles.resultCount}>
                {searchQuery.isFetching ? 'Searching…' : `${results.length} result${results.length !== 1 ? 's' : ''}`}
              </Text>
            )}
          </View>
        }
        ListEmptyComponent={
          searchQuery.isFetching ? (
            <View style={styles.center}>
              <ActivityIndicator color={colors.lime} />
            </View>
          ) : (query || category || dateFilter || freeOnly) ? (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🔍</Text>
              <Text style={styles.emptyText}>No events found</Text>
              <Text style={styles.emptySub}>Try a different search or remove some filters</Text>
            </View>
          ) : (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>✨</Text>
              <Text style={styles.emptyText}>Discover events</Text>
              <Text style={styles.emptySub}>Search by name, venue, or use the filters above</Text>
            </View>
          )
        }
        renderItem={({ item }) => (
          <EventCard
            event={item}
            onPress={(e) => navigation.navigate('EventDetail', { id: e.id })}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 52,
    paddingBottom: 10,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backBtn: { padding: 4 },
  backIcon: { fontSize: 20, color: colors.textPrimary },
  inputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchIcon: { fontSize: 14 },
  input: { flex: 1, fontSize: 14, color: colors.textPrimary },
  clearIcon: { fontSize: 12, color: colors.textMuted, padding: 4 },
  pills: { paddingHorizontal: 16, gap: 8, paddingVertical: 12 },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pillActive: { backgroundColor: colors.lime, borderColor: colors.lime },
  pillFree: { backgroundColor: colors.limeDim, borderColor: colors.lime },
  pillText: { fontSize: 12, fontWeight: '500', color: colors.textDim },
  pillTextActive: { color: colors.bg, fontWeight: '700' },
  catRow: { paddingHorizontal: 16, gap: 10, paddingBottom: 12 },
  catChip: {
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    minWidth: 64,
  },
  catChipActive: { borderColor: colors.lime, backgroundColor: colors.limeDim },
  catIcon: { fontSize: 20, marginBottom: 4 },
  catLabel: { fontSize: 10, color: colors.textDim, fontWeight: '500' },
  list: { paddingHorizontal: 16, paddingBottom: 100 },
  resultCount: { fontSize: 12, color: colors.textMuted, marginBottom: 12 },
  center: { paddingTop: 40, alignItems: 'center' },
  empty: { paddingTop: 60, alignItems: 'center', paddingHorizontal: 32 },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyText: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 6 },
  emptySub: { fontSize: 13, color: colors.textMuted, textAlign: 'center', lineHeight: 20 },
});
