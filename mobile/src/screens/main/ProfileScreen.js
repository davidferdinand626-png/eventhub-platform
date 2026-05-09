import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, Image, Alert, ActivityIndicator,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, categoryGradient } from '../../theme/colors';
import { useAuthStore } from '../../store/authStore';
import { getSaved, getAttended, getHostEvents } from '../../services/api';
import HostToggle from '../../components/HostToggle';

const TABS_ATTENDEE = ['Saved', 'Attended', 'Following'];
const TABS_HOST = ['My events', 'Saved', 'Attended'];

const STATUS_COLORS = { live: colors.red, upcoming: colors.lime, ended: colors.textMuted, cancelled: colors.textMuted };

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuthStore();
  const [tab, setTab] = useState(0);

  const isHost = user?.is_host || false;
  const TABS = isHost ? TABS_HOST : TABS_ATTENDEE;

  const savedQuery = useQuery({ queryKey: ['saved'], queryFn: getSaved });
  const attendedQuery = useQuery({ queryKey: ['attended'], queryFn: getAttended });
  const hostEventsQuery = useQuery({
    queryKey: ['hostEvents', user?.id],
    queryFn: () => getHostEvents(user.id),
    enabled: isHost,
  });

  const handleLogout = () => {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: logout },
    ]);
  };

  const saved = savedQuery.data || [];
  const attended = attendedQuery.data || [];
  const hostEvents = hostEventsQuery.data || [];

  const renderTabContent = () => {
    if (isHost && tab === 0) {
      // My events (host view)
      return (
        <View>
          {hostEvents.map((event) => (
            <TouchableOpacity
              key={event.id}
              style={styles.eventRow}
              onPress={() => navigation.navigate('EventDetail', { id: event.id })}
              activeOpacity={0.85}
            >
              <View style={[styles.eventDot, { backgroundColor: STATUS_COLORS[event.status] || colors.textMuted }]} />
              <View style={styles.eventInfo}>
                <Text style={styles.eventTitle} numberOfLines={1}>{event.title}</Text>
                <Text style={styles.eventMeta}>
                  {event.venue_name} · {event.status === 'ended' ? 'Ended' : ''}
                </Text>
              </View>
              <View style={[styles.rsvpBadge, event.status === 'ended' && styles.rsvpBadgeEnded]}>
                <Text style={[styles.rsvpText, event.status === 'ended' && styles.rsvpTextEnded]}>
                  {event.rsvp_count > 0 ? `${event.rsvp_count} going` : event.attendance_count > 0 ? `${event.attendance_count} attended` : 'No RSVPs'}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
          {hostEvents.length === 0 && (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>📅</Text>
              <Text style={styles.emptyText}>No events yet</Text>
              <TouchableOpacity style={styles.postBtn} onPress={() => navigation.navigate('CreateEvent')}>
                <Text style={styles.postBtnText}>+ Post your first event</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      );
    }

    const eventsToShow = (isHost ? tab === 1 : tab === 0) ? saved : attended;
    const isEmpty = eventsToShow.length === 0;

    if (isEmpty) {
      return (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>{(isHost ? tab === 1 : tab === 0) ? '🔖' : '🎟️'}</Text>
          <Text style={styles.emptyText}>Nothing here yet</Text>
        </View>
      );
    }

    return (
      <View style={styles.photoGrid}>
        {eventsToShow.map((event) => (
          <TouchableOpacity
            key={event.id}
            style={styles.photoItem}
            onPress={() => navigation.navigate('EventDetail', { id: event.id })}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={categoryGradient[event.category] || categoryGradient.nightlife}
              style={StyleSheet.absoluteFill}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            />
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={savedQuery.isFetching}
          onRefresh={() => { savedQuery.refetch(); attendedQuery.refetch(); hostEventsQuery.refetch(); }}
          tintColor={colors.lime}
        />
      }
    >
      {/* Top bar */}
      <View style={styles.topBar}>
        <Text style={styles.topTitle}>Profile</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Settings')} style={styles.settingsBtn}>
          <Text style={{ fontSize: 18 }}>⚙️</Text>
        </TouchableOpacity>
      </View>

      {/* Avatar + name */}
      <View style={styles.avatarRow}>
        <View style={styles.avatar}>
          {user?.avatar_url ? (
            <Image source={{ uri: user.avatar_url }} style={styles.avatarImg} />
          ) : (
            <LinearGradient colors={['#e8836a', '#c0587a']} style={styles.avatarImg} />
          )}
        </View>
        <View style={styles.nameBlock}>
          <Text style={styles.name}>{user?.full_name || 'Your name'}</Text>
          <View style={styles.handleRow}>
            <Text style={styles.handle}>@{user?.username || 'username'}</Text>
            {isHost && (
              <View style={styles.hostBadge}>
                <Text style={styles.hostBadgeText}>HOST</Text>
              </View>
            )}
          </View>
          <Text style={styles.city}>📍 {user?.city || 'Dar es Salaam'}</Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statNum}>{attended.length}</Text>
          <Text style={styles.statLabel}>{isHost ? 'Events' : 'Attended'}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statNum}>{isHost ? hostEvents.length : 3}</Text>
          <Text style={styles.statLabel}>{isHost ? 'Total RSVPs' : 'Followers'}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statNum}>{isHost ? 41 : 8}</Text>
          <Text style={styles.statLabel}>{isHost ? 'Followers' : 'Following'}</Text>
        </View>
      </View>

      {/* Action buttons */}
      <View style={styles.btnRow}>
        <TouchableOpacity style={styles.btn} onPress={() => navigation.navigate('EditProfile')}>
          <Text style={styles.btnText}>Edit profile</Text>
        </TouchableOpacity>
        {isHost ? (
          <TouchableOpacity style={styles.btnPrimary} onPress={() => navigation.navigate('CreateEvent')}>
            <Text style={styles.btnPrimaryText}>+ Post event</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.btn}>
            <Text style={styles.btnText}>Share</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.btnIcon} onPress={handleLogout}>
          <Text style={{ fontSize: 16 }}>⋯</Text>
        </TouchableOpacity>
      </View>

      {/* Host toggle */}
      <HostToggle />

      {/* Instagram linked */}
      {user?.instagram_handle && (
        <View style={styles.igRow}>
          <LinearGradient
            colors={['#f09433', '#e6683c', '#dc2743', '#bc1888']}
            style={styles.igIcon}
            start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }}
          >
            <Text style={{ fontSize: 12 }}>📸</Text>
          </LinearGradient>
          <View>
            <Text style={styles.igHandle}>@{user.instagram_handle}</Text>
            <Text style={styles.igSub}>Instagram · linked</Text>
          </View>
          <View style={styles.connectedBadge}>
            <Text style={styles.connectedText}>Connected</Text>
          </View>
        </View>
      )}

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

      {/* Tab content */}
      <View style={styles.tabContent}>
        {renderTabContent()}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingBottom: 100 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 52, paddingBottom: 8 },
  topTitle: { fontSize: 17, fontWeight: '700', color: colors.textPrimary },
  settingsBtn: { padding: 4 },
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 12 },
  avatar: { width: 60, height: 60, borderRadius: 30, overflow: 'hidden' },
  avatarImg: { width: '100%', height: '100%' },
  nameBlock: { flex: 1 },
  name: { fontSize: 17, fontWeight: '700', color: colors.textPrimary, marginBottom: 2 },
  handleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 },
  handle: { fontSize: 12, color: colors.textMuted },
  hostBadge: { backgroundColor: colors.limeDim, borderWidth: 1, borderColor: colors.limeBorder, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 1 },
  hostBadgeText: { fontSize: 8, fontWeight: '800', color: colors.lime, letterSpacing: 0.5 },
  city: { fontSize: 11, color: colors.textMuted },
  stats: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 10, gap: 0 },
  stat: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 2 },
  statLabel: { fontSize: 10, color: colors.textMuted },
  statDivider: { width: 1, backgroundColor: colors.border, marginVertical: 4 },
  btnRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingBottom: 14, alignItems: 'center' },
  btn: { flex: 1, paddingVertical: 10, borderWidth: 1, borderColor: colors.border, borderRadius: 24, alignItems: 'center' },
  btnText: { fontSize: 12, fontWeight: '500', color: colors.textPrimary },
  btnPrimary: { flex: 1, paddingVertical: 10, backgroundColor: colors.lime, borderRadius: 24, alignItems: 'center' },
  btnPrimaryText: { fontSize: 12, fontWeight: '700', color: colors.bg },
  btnIcon: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  igRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 16, marginBottom: 14, backgroundColor: '#111', borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 10 },
  igIcon: { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  igHandle: { fontSize: 12, fontWeight: '600', color: colors.textPrimary },
  igSub: { fontSize: 10, color: colors.textMuted },
  connectedBadge: { marginLeft: 'auto', backgroundColor: colors.limeDim, borderWidth: 1, borderColor: colors.limeBorder, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  connectedText: { fontSize: 10, color: colors.lime, fontWeight: '600' },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.border },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 11, position: 'relative' },
  tabActive: {},
  tabText: { fontSize: 11, fontWeight: '500', color: colors.textMuted },
  tabTextActive: { color: colors.textPrimary },
  tabBar: { position: 'absolute', bottom: -1, left: '20%', right: '20%', height: 2, backgroundColor: colors.lime, borderRadius: 1 },
  tabContent: { paddingTop: 4 },
  eventRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  eventDot: { width: 8, height: 8, borderRadius: 4 },
  eventInfo: { flex: 1 },
  eventTitle: { fontSize: 12, fontWeight: '600', color: colors.textPrimary },
  eventMeta: { fontSize: 10, color: colors.textMuted, marginTop: 1 },
  rsvpBadge: { backgroundColor: colors.limeDim, borderWidth: 1, borderColor: colors.limeBorder, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  rsvpBadgeEnded: { backgroundColor: 'transparent', borderColor: colors.border },
  rsvpText: { fontSize: 10, color: colors.lime },
  rsvpTextEnded: { color: colors.textMuted },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 2, padding: 2 },
  photoItem: { width: '49%', aspectRatio: 1, borderRadius: 4, overflow: 'hidden' },
  empty: { paddingTop: 40, alignItems: 'center', gap: 8 },
  emptyIcon: { fontSize: 32 },
  emptyText: { fontSize: 14, color: colors.textMuted },
  postBtn: { marginTop: 8, backgroundColor: colors.lime, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 10 },
  postBtnText: { fontSize: 13, fontWeight: '700', color: colors.bg },
});
