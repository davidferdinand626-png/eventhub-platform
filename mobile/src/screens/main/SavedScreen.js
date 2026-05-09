import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, categoryGradient } from '../../theme/colors';
import { getSaved, getAttended } from '../../services/api';
import { formatEventTime, formatShortDate } from '../../utils/dateUtils';

const TABS = ['Saved', 'Attended'];

function AttendedGrid({ events, onPress }) {
  if (!events.length) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyIcon}>🎟️</Text>
        <Text style={styles.emptyText}>No events attended yet</Text>
        <Text style={styles.emptySub}>Your confirmed event history will show here</Text>
      </View>
    );
  }

  return (
    <View style={styles.grid}>
      {events.map((event) => (
        <TouchableOpacity
          key={event.id}
          style={styles.gridItem}
          onPress={() => onPress(event)}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={categoryGradient[event.category] || categoryGradient.nightlife}
            style={StyleSheet.absoluteFill}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          />
          <View style={styles.gridOverlay} />
          <View style={styles.gridTag}>
            <Text style={styles.gridTagText}>Went</Text>
          </View>
          <Text style={styles.gridLabel} numberOfLines={2}>{event.title}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export default function SavedScreen({ navigation }) {
  const [tab, setTab] = useState(0);

  const savedQuery = useQuery({ queryKey: ['saved'], queryFn: getSaved });
  const attendedQuery = useQuery({ queryKey: ['attended'], queryFn: getAttended });

  const isLoading = tab === 0 ? savedQuery.isLoading : attendedQuery.isLoading;
  const isFetching = tab === 0 ? savedQuery.isFetching : attendedQuery.isFetching;
  const refetch = tab === 0 ? savedQuery.refetch : attendedQuery.refetch;

  const saved = savedQuery.data || [];
  const attended = attendedQuery.data || [];

  const navigateToEvent = (event) =>
    navigation.navigate('EventDetail', { id: event.id });

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.heading}>Saved</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {TABS.map((t, i) => (
          <TouchableOpacity
            key={t}
            style={[styles.tab, tab === i && styles.tabActive]}
            onPress={() => setTab(i)}
          >
            <Text style={[styles.tabText, tab === i && styles.tabTextActive]}>{t}</Text>
            {tab === i && <View style={styles.tabBar} />}
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.lime} size="large" />
        </View>
      ) : tab === 0 ? (
        <FlatList
          data={saved}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={isFetching && !isLoading} onRefresh={refetch} tintColor={colors.lime} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🔖</Text>
              <Text style={styles.emptyText}>Nothing saved yet</Text>
              <Text style={styles.emptySub}>Tap the bookmark on any event to save it here</Text>
              <TouchableOpacity style={styles.exploreBtn} onPress={() => navigation.navigate('Home')}>
                <Text style={styles.exploreBtnText}>Explore events</Text>
              </TouchableOpacity>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.savedRow}
              onPress={() => navigateToEvent(item)}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={categoryGradient[item.category] || categoryGradient.nightlife}
                style={styles.savedThumb}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              />
              <View style={styles.savedInfo}>
                <Text style={styles.savedTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.savedMeta}>{item.venue_name}</Text>
                <Text style={styles.savedTime}>{formatEventTime(item.starts_at)}</Text>
              </View>
              <View style={styles.savedRight}>
                {item.has_reminder && <Text style={{ fontSize: 14 }}>⏰</Text>}
                {item.status === 'live' && (
                  <View style={styles.liveDot} />
                )}
              </View>
            </TouchableOpacity>
          )}
        />
      ) : (
        <FlatList
          data={[{ key: 'grid' }]}
          keyExtractor={(item) => item.key}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={isFetching && !isLoading} onRefresh={refetch} tintColor={colors.lime} />}
          renderItem={() => <AttendedGrid events={attended} onPress={navigateToEvent} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: 16, paddingTop: 52, paddingBottom: 8 },
  heading: { fontSize: 22, fontWeight: '700', color: colors.textPrimary },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.border },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 12, position: 'relative' },
  tabActive: {},
  tabText: { fontSize: 13, fontWeight: '500', color: colors.textMuted },
  tabTextActive: { color: colors.textPrimary },
  tabBar: { position: 'absolute', bottom: -1, left: '25%', right: '25%', height: 2, backgroundColor: colors.lime, borderRadius: 1 },
  list: { padding: 16, paddingBottom: 100 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { paddingTop: 60, alignItems: 'center', paddingHorizontal: 32 },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyText: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 6 },
  emptySub: { fontSize: 13, color: colors.textMuted, textAlign: 'center', lineHeight: 20, marginBottom: 20 },
  exploreBtn: { backgroundColor: colors.limeDim, borderWidth: 1, borderColor: colors.limeBorder, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 10 },
  exploreBtnText: { fontSize: 13, color: colors.lime, fontWeight: '600' },
  savedRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 12 },
  savedThumb: { width: 52, height: 52, borderRadius: 10 },
  savedInfo: { flex: 1 },
  savedTitle: { fontSize: 13, fontWeight: '600', color: colors.textPrimary, marginBottom: 2 },
  savedMeta: { fontSize: 11, color: colors.textMuted, marginBottom: 2 },
  savedTime: { fontSize: 11, color: colors.lime, fontWeight: '500' },
  savedRight: { alignItems: 'center', gap: 4 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.red },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  gridItem: { width: '47.5%', aspectRatio: 1, borderRadius: 12, overflow: 'hidden', justifyContent: 'flex-end', padding: 8 },
  gridOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.25)' },
  gridTag: { position: 'absolute', top: 8, left: 8, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
  gridTagText: { fontSize: 8, color: '#ddd', fontWeight: '700', textTransform: 'uppercase' },
  gridLabel: { fontSize: 11, fontWeight: '600', color: '#fff', position: 'relative', zIndex: 2 },
});
