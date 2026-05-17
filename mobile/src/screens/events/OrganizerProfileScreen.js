import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  FlatList, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { colors, categoryGradient } from '../../theme/colors';
import { getUserProfile, getHostEvents, followUser, unfollowUser } from '../../services/api';
import { formatEventTime } from '../../utils/dateUtils';

export default function OrganizerProfileScreen({ route, navigation }) {
  const { username } = route.params;
  const queryClient = useQueryClient();

  const profileQuery = useQuery({
    queryKey: ['profile', username],
    queryFn: () => getUserProfile(username),
  });

  const eventsQuery = useQuery({
    queryKey: ['hostEvents', profileQuery.data?.id],
    queryFn: () => getHostEvents(profileQuery.data?.id),
    enabled: !!profileQuery.data?.id,
  });

  const followMutation = useMutation({
    mutationFn: () =>
      profileQuery.data?.is_following
        ? unfollowUser(profileQuery.data.id)
        : followUser(profileQuery.data.id),
    onSuccess: () => queryClient.invalidateQueries(['profile', username]),
  });

  const host = profileQuery.data;
  const events = eventsQuery.data || [];
  const upcoming = events.filter((e) => e.status !== 'ended' && e.status !== 'cancelled');
  const past = events.filter((e) => e.status === 'ended');

  if (profileQuery.isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.lime} size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      {/* Back */}
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.avatarWrap}>
          <LinearGradient colors={['#e8836a', '#c0587a']} style={styles.avatar} />
        </View>
        <View style={styles.nameBlock}>
          <Text style={styles.name}>{host?.full_name || username}</Text>
          <View style={styles.handleRow}>
            <Text style={styles.handle}>@{host?.username || username}</Text>
            {host?.is_host && (
              <View style={styles.hostBadge}>
                <Text style={styles.hostBadgeText}>HOST</Text>
              </View>
            )}
          </View>
          {host?.city && <Text style={styles.city}>📍 {host.city}</Text>}
        </View>
      </View>

      {/* Bio */}
      {host?.bio && <Text style={styles.bio}>{host.bio}</Text>}

      {/* Stats */}
      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statNum}>{host?.events_count || 0}</Text>
          <Text style={styles.statLabel}>Events</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statNum}>{host?.followers || 0}</Text>
          <Text style={styles.statLabel}>Followers</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statNum}>{host?.attended_count || 0}</Text>
          <Text style={styles.statLabel}>Attended</Text>
        </View>
      </View>

      {/* Follow button */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.followBtn, host?.is_following && styles.followingBtn]}
          onPress={() => followMutation.mutate()}
          disabled={followMutation.isPending}
        >
          {followMutation.isPending
            ? <ActivityIndicator size="small" color={host?.is_following ? colors.lime : colors.bg} />
            : <Text style={[styles.followBtnText, host?.is_following && styles.followingBtnText]}>
                {host?.is_following ? '✓ Following' : 'Follow'}
              </Text>
          }
        </TouchableOpacity>

        {host?.instagram_handle && (
          <TouchableOpacity style={styles.igBtn}>
            <Text style={{ fontSize: 14 }}>📸</Text>
            <Text style={styles.igBtnText}>@{host.instagram_handle}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Upcoming events */}
      {upcoming.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Upcoming</Text>
          {upcoming.map((event) => (
            <TouchableOpacity
              key={event.id}
              style={styles.eventRow}
              onPress={() => navigation.navigate('EventDetail', { id: event.id })}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={categoryGradient[event.category] || categoryGradient.nightlife}
                style={styles.eventThumb}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              />
              <View style={styles.eventInfo}>
                <Text style={styles.eventTitle} numberOfLines={1}>{event.title}</Text>
                <Text style={styles.eventMeta}>{formatEventTime(event.starts_at)}</Text>
                <Text style={styles.eventVenue} numberOfLines={1}>{event.venue_name}</Text>
              </View>
              {event.status === 'live' && (
                <View style={styles.liveBadge}>
                  <Text style={styles.liveBadgeText}>● Live</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Past events grid */}
      {past.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Past events</Text>
          <View style={styles.pastGrid}>
            {past.map((event) => (
              <TouchableOpacity
                key={event.id}
                style={styles.pastItem}
                onPress={() => navigation.navigate('EventDetail', { id: event.id })}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={categoryGradient[event.category] || categoryGradient.nightlife}
                  style={StyleSheet.absoluteFill}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                />
                <View style={styles.pastOverlay} />
                <Text style={styles.pastLabel} numberOfLines={2}>{event.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {events.length === 0 && !eventsQuery.isLoading && (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📅</Text>
          <Text style={styles.emptyText}>No events yet</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingBottom: 60 },
  loading: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  backBtn: { paddingHorizontal: 16, paddingTop: 52, paddingBottom: 12 },
  backText: { fontSize: 15, color: colors.textMuted },
  header: { flexDirection: 'row', gap: 14, paddingHorizontal: 16, paddingBottom: 12, alignItems: 'center' },
  avatarWrap: { width: 72, height: 72, borderRadius: 36, overflow: 'hidden' },
  avatar: { width: '100%', height: '100%' },
  nameBlock: { flex: 1 },
  name: { fontSize: 20, fontWeight: '700', color: colors.textPrimary, marginBottom: 3 },
  handleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 },
  handle: { fontSize: 13, color: colors.textMuted },
  hostBadge: { backgroundColor: colors.limeDim, borderWidth: 1, borderColor: colors.limeBorder, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 1 },
  hostBadgeText: { fontSize: 8, fontWeight: '800', color: colors.lime, letterSpacing: 0.5 },
  city: { fontSize: 12, color: colors.textMuted },
  bio: { fontSize: 14, color: colors.textPrimary, paddingHorizontal: 16, marginBottom: 14, lineHeight: 20 },
  stats: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.border, borderBottomWidth: 1, borderBottomColor: colors.border },
  stat: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginBottom: 2 },
  statLabel: { fontSize: 10, color: colors.textMuted },
  statDivider: { width: 1, backgroundColor: colors.border, marginVertical: 4 },
  actions: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingVertical: 14 },
  followBtn: { flex: 1, backgroundColor: colors.lime, borderRadius: 24, paddingVertical: 10, alignItems: 'center' },
  followingBtn: { backgroundColor: colors.limeDim, borderWidth: 1, borderColor: colors.limeBorder },
  followBtnText: { fontSize: 14, fontWeight: '700', color: colors.bg },
  followingBtnText: { color: colors.lime },
  igBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, borderColor: colors.border, borderRadius: 24 },
  igBtnText: { fontSize: 12, color: colors.textDim },
  divider: { height: 1, backgroundColor: colors.border, marginHorizontal: 16, marginBottom: 4 },
  section: { paddingHorizontal: 16, paddingTop: 16 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 12 },
  eventRow: { flexDirection: 'row', gap: 12, alignItems: 'center', marginBottom: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 10 },
  eventThumb: { width: 52, height: 52, borderRadius: 10 },
  eventInfo: { flex: 1 },
  eventTitle: { fontSize: 13, fontWeight: '600', color: colors.textPrimary, marginBottom: 2 },
  eventMeta: { fontSize: 11, color: colors.lime, fontWeight: '500', marginBottom: 1 },
  eventVenue: { fontSize: 11, color: colors.textMuted },
  liveBadge: { backgroundColor: colors.red, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 3 },
  liveBadgeText: { fontSize: 9, color: '#fff', fontWeight: '700' },
  pastGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pastItem: { width: '47%', aspectRatio: 1.4, borderRadius: 12, overflow: 'hidden', justifyContent: 'flex-end', padding: 8 },
  pastOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.3)' },
  pastLabel: { fontSize: 11, fontWeight: '600', color: '#fff', position: 'relative', zIndex: 2 },
  empty: { paddingTop: 40, alignItems: 'center', gap: 8 },
  emptyIcon: { fontSize: 32 },
  emptyText: { fontSize: 14, color: colors.textMuted },
});
