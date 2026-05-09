import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Alert, Linking, Share,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { colors, categoryGradient, categoryColor } from '../../theme/colors';
import { getEvent, rsvpEvent, removeRsvp, saveEvent, unsaveEvent, toggleReminder } from '../../services/api';
import { formatFullDate, isLiveNow, formatStartedAgo } from '../../utils/dateUtils';
import { useAuthStore } from '../../store/authStore';

export default function EventDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const { data: event, isLoading, error } = useQuery({
    queryKey: ['event', id],
    queryFn: () => getEvent(id),
  });

  const rsvpMutation = useMutation({
    mutationFn: () => event?.has_rsvp ? removeRsvp(id) : rsvpEvent(id),
    onSuccess: () => queryClient.invalidateQueries(['event', id]),
  });

  const saveMutation = useMutation({
    mutationFn: () => event?.is_saved ? unsaveEvent(id) : saveEvent(id),
    onSuccess: () => queryClient.invalidateQueries(['event', id]),
  });

  const reminderMutation = useMutation({
    mutationFn: () => toggleReminder(id, !event?.has_reminder),
    onSuccess: () => queryClient.invalidateQueries(['event', id]),
  });

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.lime} size="large" />
      </View>
    );
  }

  if (!event) {
    return (
      <View style={styles.loading}>
        <Text style={{ color: colors.textMuted }}>Event not found</Text>
      </View>
    );
  }

  const isLive = isLiveNow(event);
  const gradient = categoryGradient[event.category] || categoryGradient.nightlife;
  const accentColor = categoryColor[event.category] || colors.lime;
  const isOwner = user?.id === event.host_id;

  const handleShare = async () => {
    await Share.share({ message: `Check out ${event.title} on Zenvy!` });
  };

  const openTicketLink = () => {
    if (event.ticket_link) Linking.openURL(event.ticket_link);
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Cover */}
        <View style={styles.cover}>
          {event.cover_image_url ? (
            <Image source={{ uri: event.cover_image_url }} style={StyleSheet.absoluteFill} contentFit="cover" />
          ) : (
            <LinearGradient colors={gradient} style={StyleSheet.absoluteFill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />
          )}
          <View style={styles.coverOverlay} />

          {/* Back / share */}
          <View style={styles.coverActions}>
            <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.goBack()}>
              <Text style={styles.actionIcon}>←</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={handleShare}>
              <Text style={styles.actionIcon}>↑</Text>
            </TouchableOpacity>
          </View>

          {/* Status tag */}
          {isLive && (
            <View style={styles.liveTag}>
              <Text style={styles.liveTagText}>● Live now</Text>
            </View>
          )}
        </View>

        {/* Content */}
        <View style={styles.body}>
          {/* Category + title */}
          <Text style={[styles.category, { color: accentColor }]}>
            {event.category?.toUpperCase()}
          </Text>
          <Text style={styles.title}>{event.title}</Text>

          {/* Live status or time */}
          {isLive ? (
            <View style={styles.liveRow}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>{formatStartedAgo(event.starts_at)}</Text>
              <Text style={styles.rsvpCount}>{event.rsvp_count} going</Text>
            </View>
          ) : (
            <Text style={styles.time}>{formatFullDate(event.starts_at)}</Text>
          )}

          {/* Venue */}
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}><Text>📍</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.infoLabel}>{event.venue_name || 'Venue TBC'}</Text>
              {event.venue_address && <Text style={styles.infoSub}>{event.venue_address}</Text>}
            </View>
          </View>

          {/* Ticket */}
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}><Text>🎟️</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.infoLabel}>
                {event.is_free ? 'Free entry' : `TZS ${event.ticket_price?.toLocaleString()}`}
              </Text>
              {event.ticket_link && (
                <TouchableOpacity onPress={openTicketLink}>
                  <Text style={styles.ticketLink}>Get tickets →</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Dress code */}
          {event.dress_code && (
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}><Text>👔</Text></View>
              <Text style={styles.infoLabel}>Dress code: {event.dress_code}</Text>
            </View>
          )}

          {/* Age limit */}
          {event.age_limit && (
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}><Text>🔞</Text></View>
              <Text style={styles.infoLabel}>{event.age_limit}+ only</Text>
            </View>
          )}

          {/* Description */}
          {event.description && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>About</Text>
              <Text style={styles.description}>{event.description}</Text>
            </View>
          )}

          {/* Divider */}
          <View style={styles.divider} />

          {/* Host */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Hosted by</Text>
            <TouchableOpacity
              style={styles.hostCard}
              onPress={() => event.host_username && navigation.navigate('OrganizerProfile', { username: event.host_username })}
              activeOpacity={0.85}
            >
              <LinearGradient colors={['#e8836a', '#c0587a']} style={styles.hostAvatar} />
              <View style={{ flex: 1 }}>
                <Text style={styles.hostName}>{event.host_name || 'Host'}</Text>
                {event.host_username && <Text style={styles.hostHandle}>@{event.host_username}</Text>}
              </View>
              <Text style={styles.hostArrow}>→</Text>
            </TouchableOpacity>
          </View>

          {/* Map preview */}
          {event.location_lat && event.location_lng && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Location</Text>
              <View style={styles.mapPreview}>
                <MapView
                  style={StyleSheet.absoluteFill}
                  initialRegion={{
                    latitude: event.location_lat,
                    longitude: event.location_lng,
                    latitudeDelta: 0.008,
                    longitudeDelta: 0.008,
                  }}
                  scrollEnabled={false}
                  zoomEnabled={false}
                  customMapStyle={darkMapStyle}
                >
                  <Marker coordinate={{ latitude: event.location_lat, longitude: event.location_lng }} />
                </MapView>
              </View>
            </View>
          )}

          {/* Reminder */}
          {event.is_saved && !isLive && (
            <TouchableOpacity
              style={[styles.reminderBtn, event.has_reminder && styles.reminderBtnActive]}
              onPress={() => reminderMutation.mutate()}
              disabled={reminderMutation.isPending}
            >
              <Text style={{ fontSize: 16, marginRight: 8 }}>{event.has_reminder ? '⏰' : '🔔'}</Text>
              <Text style={[styles.reminderText, event.has_reminder && styles.reminderTextActive]}>
                {event.has_reminder ? 'Reminder set (2h before)' : 'Set a reminder'}
              </Text>
            </TouchableOpacity>
          )}

          {/* Host edit button */}
          {isOwner && (
            <TouchableOpacity
              style={styles.editBtn}
              onPress={() => navigation.navigate('EditEvent', { event })}
            >
              <Text style={styles.editBtnText}>Edit event</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      {/* Bottom action bar */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.saveButton}
          onPress={() => saveMutation.mutate()}
          disabled={saveMutation.isPending}
        >
          <Text style={{ fontSize: 18 }}>{event.is_saved ? '🔖' : '🏷️'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.rsvpButton, event.has_rsvp && styles.rsvpButtonActive]}
          onPress={() => rsvpMutation.mutate()}
          disabled={rsvpMutation.isPending}
        >
          {rsvpMutation.isPending ? (
            <ActivityIndicator color={colors.bg} size="small" />
          ) : (
            <Text style={[styles.rsvpText, event.has_rsvp && styles.rsvpTextActive]}>
              {event.has_rsvp ? "✓ I'm going" : isLive ? "I'm here" : "I'm going"}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  loading: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  cover: { height: 260, position: 'relative' },
  coverOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.3)' },
  coverActions: { position: 'absolute', top: 52, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' },
  actionBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },
  actionIcon: { fontSize: 16, color: '#fff', fontWeight: '600' },
  liveTag: { position: 'absolute', bottom: 16, left: 16, backgroundColor: colors.red, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  liveTagText: { fontSize: 11, color: '#fff', fontWeight: '700' },
  body: { padding: 20 },
  category: { fontSize: 10, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 6 },
  title: { fontSize: 24, fontWeight: '800', color: colors.textPrimary, lineHeight: 30, marginBottom: 10 },
  liveRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.red },
  liveText: { fontSize: 13, color: colors.redText, fontWeight: '600' },
  rsvpCount: { fontSize: 12, color: colors.textMuted, marginLeft: 'auto' },
  time: { fontSize: 14, color: colors.textMuted, marginBottom: 16 },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 12 },
  infoIcon: { width: 28, alignItems: 'center', marginTop: 2 },
  infoLabel: { fontSize: 14, color: colors.textPrimary, fontWeight: '500' },
  infoSub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  ticketLink: { fontSize: 13, color: colors.lime, fontWeight: '600', marginTop: 2 },
  section: { marginTop: 16 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: colors.textMuted, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  description: { fontSize: 14, color: colors.textPrimary, lineHeight: 22 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 16 },
  hostCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 12 },
  hostAvatar: { width: 44, height: 44, borderRadius: 22 },
  hostName: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
  hostHandle: { fontSize: 11, color: colors.textMuted, marginTop: 1 },
  hostArrow: { fontSize: 16, color: colors.textMuted },
  mapPreview: { height: 160, borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  reminderBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12, marginTop: 14 },
  reminderBtnActive: { borderColor: colors.lime, backgroundColor: colors.limeDim },
  reminderText: { fontSize: 13, color: colors.textMuted, fontWeight: '500' },
  reminderTextActive: { color: colors.lime },
  editBtn: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12, marginTop: 12, alignItems: 'center' },
  editBtnText: { fontSize: 13, color: colors.textPrimary, fontWeight: '500' },
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', gap: 12, alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32,
    backgroundColor: colors.bg,
    borderTopWidth: 1, borderTopColor: colors.border,
  },
  saveButton: { width: 50, height: 50, borderRadius: 25, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  rsvpButton: { flex: 1, backgroundColor: colors.lime, borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  rsvpButtonActive: { backgroundColor: colors.limeDim, borderWidth: 1, borderColor: colors.limeBorder },
  rsvpText: { fontSize: 15, fontWeight: '700', color: colors.bg },
  rsvpTextActive: { color: colors.lime },
});

const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#0d0d18' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#555570' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1e1e2e' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#060614' }] },
  { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
];
