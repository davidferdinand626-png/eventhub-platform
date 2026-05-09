import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, RefreshControl,
  TouchableOpacity, ActivityIndicator, StatusBar,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { colors } from '../../theme/colors';
import { getFeed, getRightNow } from '../../services/api';
import { useLocationStore } from '../../store/locationStore';
import EventCard from '../../components/EventCard';
import FilterPills from '../../components/FilterPills';
import RightNowBadge from '../../components/RightNowBadge';

export default function HomeScreen({ navigation }) {
  const [activeFilter, setActiveFilter] = useState(null);
  const { getCoords } = useLocationStore();
  const coords = getCoords();

  const feedQuery = useQuery({
    queryKey: ['feed', activeFilter, coords],
    queryFn: () => getFeed({ lat: coords.lat, lng: coords.lng, category: activeFilter }),
  });

  const nowQuery = useQuery({
    queryKey: ['now', coords],
    queryFn: () => getRightNow({ lat: coords.lat, lng: coords.lng }),
    refetchInterval: 3 * 60 * 1000, // refresh every 3 min
  });

  const onRefresh = useCallback(() => {
    feedQuery.refetch();
    nowQuery.refetch();
  }, []);

  const events = feedQuery.data || [];
  const nowCount = nowQuery.data?.length || 0;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <FlatList
        data={events}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={feedQuery.isFetching && !feedQuery.isLoading}
            onRefresh={onRefresh}
            tintColor={colors.lime}
          />
        }
        ListHeaderComponent={
          <View>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.logo}>zen<Text style={styles.logoAccent}>vy</Text></Text>
              <View style={styles.headerIcons}>
                <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Search')}>
                  <Text style={styles.iconText}>🔍</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Notifications')}>
                  <Text style={styles.iconText}>🔔</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Filter pills */}
            <FilterPills active={activeFilter} onChange={setActiveFilter} />

            {/* Right Now badge */}
            {nowCount > 0 && <RightNowBadge count={nowCount} />}
          </View>
        }
        ListEmptyComponent={
          feedQuery.isLoading ? (
            <View style={styles.center}>
              <ActivityIndicator color={colors.lime} size="large" />
            </View>
          ) : (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🌙</Text>
              <Text style={styles.emptyTitle}>Nothing yet</Text>
              <Text style={styles.emptySub}>
                {activeFilter
                  ? `No ${activeFilter} events nearby right now. Try another category.`
                  : 'No events near you right now. Check back soon or explore the map.'}
              </Text>
              <TouchableOpacity
                style={styles.emptyBtn}
                onPress={() => navigation.navigate('Map')}
              >
                <Text style={styles.emptyBtnText}>Explore the map</Text>
              </TouchableOpacity>
            </View>
          )
        }
        renderItem={({ item }) => (
          <EventCard
            event={item}
            onPress={(e) => navigation.navigate('EventDetail', { id: e.id })}
            style={styles.card}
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
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 52,
    paddingBottom: 8,
  },
  logo: { fontSize: 22, color: colors.textPrimary, fontWeight: '300', letterSpacing: -0.5, fontStyle: 'italic' },
  logoAccent: { color: colors.lime },
  headerIcons: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: { fontSize: 15 },
  list: { paddingHorizontal: 16, paddingBottom: 100 },
  card: {},
  center: { paddingTop: 60, alignItems: 'center' },
  empty: { paddingTop: 60, alignItems: 'center', paddingHorizontal: 32 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginBottom: 8 },
  emptySub: { fontSize: 13, color: colors.textMuted, textAlign: 'center', lineHeight: 20, marginBottom: 24 },
  emptyBtn: {
    backgroundColor: colors.limeDim,
    borderWidth: 1,
    borderColor: colors.limeBorder,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  emptyBtnText: { fontSize: 13, color: colors.lime, fontWeight: '600' },
});
