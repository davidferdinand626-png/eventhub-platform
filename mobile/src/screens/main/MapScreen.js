import React, { useState, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  ActivityIndicator, Dimensions,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useQuery } from '@tanstack/react-query';
import { colors, categoryColor } from '../../theme/colors';
import { getMapEvents } from '../../services/api';
import { useLocationStore } from '../../store/locationStore';
import { formatTimeUntil } from '../../utils/dateUtils';
import { formatDistance } from '../../utils/locationUtils';

const { height } = Dimensions.get('window');

const DAR_REGION = {
  latitude: -6.7924,
  longitude: 39.2083,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

export default function MapScreen({ navigation }) {
  const mapRef = useRef(null);
  const [region, setRegion] = useState(DAR_REGION);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const { coords } = useLocationStore();

  const { data: events = [], isFetching } = useQuery({
    queryKey: ['mapEvents', region],
    queryFn: () =>
      getMapEvents({
        sw_lat: region.latitude - region.latitudeDelta / 2,
        sw_lng: region.longitude - region.longitudeDelta / 2,
        ne_lat: region.latitude + region.latitudeDelta / 2,
        ne_lng: region.longitude + region.longitudeDelta / 2,
      }),
    enabled: true,
  });

  const handleRegionChange = useCallback((r) => {
    setRegion(r);
  }, []);

  const pinColor = (event) => {
    if (event.status === 'live') return colors.red;
    return categoryColor[event.category] || colors.lime;
  };

  const centreOnUser = () => {
    if (!coords) return;
    mapRef.current?.animateToRegion(
      { latitude: coords.lat, longitude: coords.lng, latitudeDelta: 0.02, longitudeDelta: 0.02 },
      400
    );
  };

  return (
    <View style={styles.container}>
      {/* Search bar floating on top */}
      <View style={styles.searchBar}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TouchableOpacity
          style={styles.searchTouchable}
          onPress={() => navigation.navigate('Search')}
        >
          <Text style={styles.searchPlaceholder}>Search events nearby</Text>
        </TouchableOpacity>
      </View>

      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={coords
          ? { latitude: coords.lat, longitude: coords.lng, latitudeDelta: 0.04, longitudeDelta: 0.04 }
          : DAR_REGION
        }
        onRegionChangeComplete={handleRegionChange}
        customMapStyle={mapStyle}
        showsUserLocation
        showsMyLocationButton={false}
      >
        {events.map((event) => (
          <Marker
            key={event.id}
            coordinate={{ latitude: event.location_lat, longitude: event.location_lng }}
            onPress={() => setSelectedEvent(event)}
          >
            <View style={[styles.pin, { backgroundColor: pinColor(event) }]}>
              <Text style={styles.pinText} numberOfLines={1}>
                {event.status === 'live' ? '● ' : ''}{event.title.split(' ').slice(0, 2).join(' ')}
              </Text>
            </View>
            <View style={[styles.pinTail, { backgroundColor: pinColor(event) }]} />
          </Marker>
        ))}
      </MapView>

      {/* Locate me button */}
      <TouchableOpacity style={styles.locateBtn} onPress={centreOnUser}>
        <Text style={{ fontSize: 18 }}>📍</Text>
      </TouchableOpacity>

      {/* Loading indicator */}
      {isFetching && (
        <View style={styles.loadingBadge}>
          <ActivityIndicator size="small" color={colors.lime} />
        </View>
      )}

      {/* Bottom sheet */}
      <View style={styles.sheet}>
        <View style={styles.handle} />

        {selectedEvent ? (
          <TouchableOpacity
            style={styles.selectedCard}
            onPress={() => navigation.navigate('EventDetail', { id: selectedEvent.id })}
            activeOpacity={0.85}
          >
            <View style={[styles.selectedDot, { backgroundColor: pinColor(selectedEvent) }]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.selectedTitle} numberOfLines={1}>{selectedEvent.title}</Text>
              <Text style={styles.selectedMeta}>
                {selectedEvent.venue_name}
                {selectedEvent.location_lat && coords
                  ? ` · ${formatDistance(Math.sqrt(
                      ((selectedEvent.location_lat - coords.lat) * 111000) ** 2 +
                      ((selectedEvent.location_lng - coords.lng) * 111000) ** 2
                    ))}`
                  : ''}
              </Text>
              <Text style={[styles.selectedTime, { color: pinColor(selectedEvent) }]}>
                {selectedEvent.status === 'live' ? '● Live now' : formatTimeUntil(selectedEvent.starts_at)}
              </Text>
            </View>
            <Text style={styles.arrow}>→</Text>
          </TouchableOpacity>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.miniCards}>
            {events.slice(0, 6).map((event) => (
              <TouchableOpacity
                key={event.id}
                style={styles.miniCard}
                onPress={() => navigation.navigate('EventDetail', { id: event.id })}
                activeOpacity={0.85}
              >
                <Text style={[styles.miniTag, { color: pinColor(event) }]}>
                  {event.status === 'live' ? 'Live now' : event.category}
                </Text>
                <Text style={styles.miniTitle} numberOfLines={2}>{event.title}</Text>
                <Text style={styles.miniDist}>{event.venue_name}</Text>
              </TouchableOpacity>
            ))}
            {events.length === 0 && !isFetching && (
              <Text style={styles.noEvents}>No events in this area</Text>
            )}
          </ScrollView>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  map: { flex: 1 },
  searchBar: {
    position: 'absolute',
    top: 52,
    left: 16,
    right: 16,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(10,10,15,0.92)',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 46,
    gap: 8,
  },
  searchIcon: { fontSize: 15 },
  searchTouchable: { flex: 1 },
  searchPlaceholder: { fontSize: 13, color: colors.textMuted },
  pin: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    maxWidth: 120,
  },
  pinText: { fontSize: 9, fontWeight: '700', color: '#0a0a0f' },
  pinTail: { width: 2, height: 6, alignSelf: 'center', marginTop: -1 },
  locateBtn: {
    position: 'absolute',
    right: 16,
    bottom: 200,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingBadge: {
    position: 'absolute',
    top: 110,
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#0f0f1a',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    borderRadius: 20,
    paddingBottom: 24,
    paddingTop: 10,
    minHeight: 140,
  },
  handle: { width: 36, height: 4, backgroundColor: colors.border, borderRadius: 2, alignSelf: 'center', marginBottom: 12 },
  miniCards: { paddingHorizontal: 14, gap: 10 },
  miniCard: {
    width: 150,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 10,
  },
  miniTag: { fontSize: 9, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  miniTitle: { fontSize: 11, fontWeight: '600', color: colors.textPrimary, lineHeight: 15, marginBottom: 4 },
  miniDist: { fontSize: 9, color: colors.textMuted },
  noEvents: { fontSize: 13, color: colors.textMuted, paddingHorizontal: 16 },
  selectedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 14,
  },
  selectedDot: { width: 10, height: 10, borderRadius: 5 },
  selectedTitle: { fontSize: 14, fontWeight: '600', color: colors.textPrimary, marginBottom: 2 },
  selectedMeta: { fontSize: 11, color: colors.textMuted, marginBottom: 2 },
  selectedTime: { fontSize: 11, fontWeight: '600' },
  arrow: { fontSize: 16, color: colors.textMuted },
});

// Google Maps dark style matching Zenvy palette
const mapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#0d0d18' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#555570' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0a0a0f' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1e1e2e' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#2a2a3e' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#060614' }] },
  { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
];
