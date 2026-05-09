import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { colors, categoryGradient, categoryColor } from '../theme/colors';
import { formatEventTime, formatStartedAgo, formatTimeUntil } from '../utils/dateUtils';
import { formatDistance } from '../utils/locationUtils';
import { saveEvent, unsaveEvent } from '../services/api';

const CATEGORY_ICONS = {
  nightlife: '🌙', music: '🎵', food: '🍴', art: '🎨',
  sports: '⚽', outdoor: '🌿', campus: '🎓', tech: '💻',
};

export default function EventCard({ event, onPress, style }) {
  const [saved, setSaved] = useState(event.is_saved || false);
  const [saving, setSaving] = useState(false);

  const isLive   = event.status === 'live';
  const gradient = event.cover_image_url
    ? null
    : categoryGradient[event.category] || categoryGradient.nightlife;

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    const nextSaved = !saved;
    setSaved(nextSaved);
    try {
      if (nextSaved) await saveEvent(event.id);
      else await unsaveEvent(event.id);
    } catch {
      setSaved(!nextSaved); // revert
    } finally {
      setSaving(false);
    }
  };

  const timeLabel = isLive
    ? formatStartedAgo(event.starts_at)
    : formatTimeUntil(event.starts_at);

  return (
    <TouchableOpacity style={[styles.card, style]} onPress={() => onPress?.(event)} activeOpacity={0.88}>
      {/* Cover */}
      <View style={styles.cover}>
        {event.cover_image_url ? (
          <Image source={{ uri: event.cover_image_url }} style={StyleSheet.absoluteFill} contentFit="cover" />
        ) : (
          <LinearGradient colors={gradient} style={StyleSheet.absoluteFill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />
        )}
        {/* Dot pattern overlay */}
        <View style={styles.dotPattern} />

        {/* Status tag */}
        <View style={[styles.tag, isLive ? styles.tagLive : styles.tagCategory]}>
          <Text style={[styles.tagText, isLive ? styles.tagTextLive : { color: categoryColor[event.category] || colors.lime }]}>
            {isLive ? '● Live' : timeLabel}
          </Text>
        </View>

        {/* Distance */}
        {event.distance_m != null && (
          <View style={styles.distanceBadge}>
            <Text style={styles.distanceText}>{formatDistance(event.distance_m)}</Text>
          </View>
        )}
      </View>

      {/* Body */}
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>{event.title}</Text>
        <Text style={styles.meta} numberOfLines={1}>
          📍 {event.venue_name || event.venue_address || 'Dar es Salaam'}
          {event.is_free ? '  ·  Free entry' : event.ticket_price ? `  ·  TZS ${event.ticket_price?.toLocaleString()}` : ''}
        </Text>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.goingRow}>
          <View style={styles.avatarStack}>
            {[colors.lime, colors.purple, colors.blue].map((c, i) => (
              <View key={i} style={[styles.avatar, { backgroundColor: c, marginLeft: i > 0 ? -4 : 0 }]} />
            ))}
          </View>
          <Text style={styles.goingText}>
            {event.rsvp_count > 0 ? `${event.rsvp_count} going` : 'Be first to go'}
          </Text>
        </View>

        <Pressable onPress={handleSave} hitSlop={8} style={styles.saveBtn}>
          <Text style={{ fontSize: 14, color: saved ? colors.lime : colors.textMuted }}>
            {saved ? '🔖' : '🏷️'}
          </Text>
        </Pressable>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: 12,
  },
  cover: {
    height: 110,
    position: 'relative',
    justifyContent: 'flex-end',
    padding: 8,
  },
  dotPattern: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },
  tag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    position: 'relative',
    zIndex: 2,
  },
  tagLive: {
    backgroundColor: colors.red,
  },
  tagCategory: {
    backgroundColor: colors.limeDim,
    borderWidth: 1,
    borderColor: colors.limeBorder,
  },
  tagText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  tagTextLive: { color: '#fff' },
  distanceBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(10,10,15,0.7)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    zIndex: 2,
  },
  distanceText: { fontSize: 9, color: colors.textDim },
  body: { paddingHorizontal: 12, paddingTop: 10, paddingBottom: 6 },
  title: { fontSize: 13, fontWeight: '600', color: colors.textPrimary, marginBottom: 3 },
  meta: { fontSize: 10, color: colors.textMuted },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  goingRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  avatarStack: { flexDirection: 'row' },
  avatar: { width: 14, height: 14, borderRadius: 7, borderWidth: 1, borderColor: colors.bg },
  goingText: { fontSize: 10, color: colors.textMuted, marginLeft: 4 },
  saveBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
