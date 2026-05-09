import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  Switch, Alert, ActivityIndicator, Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import MapView, { Marker } from 'react-native-maps';
import { colors, categoryColor } from '../../theme/colors';
import { createEvent, publishEvent, uploadImage } from '../../services/api';
import { useLocationStore } from '../../store/locationStore';

const CATEGORIES = [
  { key: 'nightlife', label: 'Nightlife', icon: '🌙' },
  { key: 'music',     label: 'Music',     icon: '🎵' },
  { key: 'food',      label: 'Food',      icon: '🍴' },
  { key: 'art',       label: 'Art',       icon: '🎨' },
  { key: 'sports',    label: 'Sports',    icon: '⚽' },
  { key: 'outdoor',   label: 'Outdoor',   icon: '🌿' },
  { key: 'campus',    label: 'Campus',    icon: '🎓' },
  { key: 'tech',      label: 'Tech',      icon: '💻' },
];

const STEPS = ['Info', 'Date & Venue', 'Cover', 'Publish'];

export default function CreateEventScreen({ navigation }) {
  const { getCoords } = useLocationStore();
  const coords = getCoords();

  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('nightlife');
  const [description, setDescription] = useState('');
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [venueName, setVenueName] = useState('');
  const [venueAddress, setVenueAddress] = useState('');
  const [pinCoords, setPinCoords] = useState(coords);
  const [isFree, setIsFree] = useState(true);
  const [ticketPrice, setTicketPrice] = useState('');
  const [ticketLink, setTicketLink] = useState('');
  const [dressCode, setDressCode] = useState('');
  const [coverUri, setCoverUri] = useState(null);
  const [coverUrl, setCoverUrl] = useState(null);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.85,
    });
    if (!result.canceled) {
      setCoverUri(result.assets[0].uri);
    }
  };

  const uploadCover = async () => {
    if (!coverUri) return null;
    try {
      const url = await uploadImage(coverUri, 'events');
      setCoverUrl(url);
      return url;
    } catch {
      return null;
    }
  };

  const handleSave = async (publish = false) => {
    if (!title.trim()) { Alert.alert('Add a title'); return; }
    if (!startsAt.trim()) { Alert.alert('Add a start time'); return; }
    if (!endsAt.trim()) { Alert.alert('Add an end time'); return; }

    setSaving(true);
    try {
      const imgUrl = await uploadCover();
      const event = await createEvent({
        title: title.trim(),
        description: description.trim(),
        category,
        venue_name: venueName.trim(),
        venue_address: venueAddress.trim(),
        lat: pinCoords?.lat,
        lng: pinCoords?.lng,
        starts_at: new Date(startsAt).toISOString(),
        ends_at: new Date(endsAt).toISOString(),
        is_free: isFree,
        ticket_price: !isFree && ticketPrice ? parseFloat(ticketPrice) : null,
        ticket_link: ticketLink.trim() || null,
        dress_code: dressCode.trim() || null,
        cover_image_url: imgUrl,
      });

      if (publish) {
        await publishEvent(event.id);
      }

      Alert.alert(
        publish ? 'Event published! 🎉' : 'Event saved as draft',
        publish ? 'Your event is now live on Zenvy.' : 'You can publish it from your profile.',
        [{ text: 'Done', onPress: () => navigation.goBack() }]
      );
    } catch (err) {
      Alert.alert('Error', err?.response?.data?.error || 'Could not save event. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 0: return (
        <View>
          <Text style={styles.fieldLabel}>Event title *</Text>
          <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="What's happening?" placeholderTextColor={colors.textMuted} maxLength={100} />

          <Text style={styles.fieldLabel}>Category *</Text>
          <View style={styles.catGrid}>
            {CATEGORIES.map((c) => (
              <TouchableOpacity
                key={c.key}
                style={[styles.catChip, category === c.key && { borderColor: categoryColor[c.key], backgroundColor: `${categoryColor[c.key]}15` }]}
                onPress={() => setCategory(c.key)}
              >
                <Text style={styles.catIcon}>{c.icon}</Text>
                <Text style={[styles.catLabel, category === c.key && { color: categoryColor[c.key] }]}>{c.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.fieldLabel}>Description</Text>
          <TextInput
            style={[styles.input, styles.textarea]}
            value={description}
            onChangeText={setDescription}
            placeholder="Tell people what to expect..."
            placeholderTextColor={colors.textMuted}
            multiline
            numberOfLines={4}
            maxLength={500}
          />
        </View>
      );

      case 1: return (
        <View>
          <Text style={styles.fieldLabel}>Starts *</Text>
          <TextInput style={styles.input} value={startsAt} onChangeText={setStartsAt} placeholder="2025-07-20 21:00" placeholderTextColor={colors.textMuted} />

          <Text style={styles.fieldLabel}>Ends *</Text>
          <TextInput style={styles.input} value={endsAt} onChangeText={setEndsAt} placeholder="2025-07-21 02:00" placeholderTextColor={colors.textMuted} />

          <Text style={styles.fieldLabel}>Venue name</Text>
          <TextInput style={styles.input} value={venueName} onChangeText={setVenueName} placeholder="Club Kili, Mlimani City..." placeholderTextColor={colors.textMuted} />

          <Text style={styles.fieldLabel}>Address</Text>
          <TextInput style={styles.input} value={venueAddress} onChangeText={setVenueAddress} placeholder="Masaki, Dar es Salaam" placeholderTextColor={colors.textMuted} />

          {/* Map pin picker */}
          <Text style={styles.fieldLabel}>Pin location (drag to adjust)</Text>
          <View style={styles.mapPicker}>
            <MapView
              style={StyleSheet.absoluteFill}
              initialRegion={{
                latitude: pinCoords?.lat || -6.7924,
                longitude: pinCoords?.lng || 39.2083,
                latitudeDelta: 0.02,
                longitudeDelta: 0.02,
              }}
              customMapStyle={darkMap}
              onPress={(e) => setPinCoords({ lat: e.nativeEvent.coordinate.latitude, lng: e.nativeEvent.coordinate.longitude })}
            >
              {pinCoords && (
                <Marker
                  coordinate={{ latitude: pinCoords.lat, longitude: pinCoords.lng }}
                  draggable
                  onDragEnd={(e) => setPinCoords({ lat: e.nativeEvent.coordinate.latitude, lng: e.nativeEvent.coordinate.longitude })}
                />
              )}
            </MapView>
          </View>

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Free entry</Text>
            <Switch value={isFree} onValueChange={setIsFree} trackColor={{ false: colors.border, true: colors.lime }} thumbColor={colors.bg} />
          </View>

          {!isFree && (
            <>
              <Text style={styles.fieldLabel}>Ticket price (TZS)</Text>
              <TextInput style={styles.input} value={ticketPrice} onChangeText={setTicketPrice} placeholder="10000" placeholderTextColor={colors.textMuted} keyboardType="numeric" />
              <Text style={styles.fieldLabel}>Ticket link (optional)</Text>
              <TextInput style={styles.input} value={ticketLink} onChangeText={setTicketLink} placeholder="https://..." placeholderTextColor={colors.textMuted} keyboardType="url" autoCapitalize="none" />
            </>
          )}

          <Text style={styles.fieldLabel}>Dress code (optional)</Text>
          <TextInput style={styles.input} value={dressCode} onChangeText={setDressCode} placeholder="Smart casual, All white..." placeholderTextColor={colors.textMuted} />
        </View>
      );

      case 2: return (
        <View>
          <Text style={styles.fieldLabel}>Cover image</Text>
          <TouchableOpacity style={styles.coverPicker} onPress={pickImage}>
            {coverUri ? (
              <Image source={{ uri: coverUri }} style={StyleSheet.absoluteFill} contentFit="cover" />
            ) : (
              <>
                <LinearGradient colors={['#1a0a2e', '#3d1060']} style={StyleSheet.absoluteFill} />
                <Text style={{ fontSize: 32, marginBottom: 8 }}>🖼️</Text>
                <Text style={styles.coverPickerText}>Tap to add a cover image</Text>
                <Text style={styles.coverPickerSub}>16:9 ratio recommended</Text>
              </>
            )}
          </TouchableOpacity>
          {coverUri && (
            <TouchableOpacity style={styles.changeCover} onPress={pickImage}>
              <Text style={styles.changeCoverText}>Change image</Text>
            </TouchableOpacity>
          )}
        </View>
      );

      case 3: return (
        <View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>{title || 'Untitled event'}</Text>
            <Text style={styles.summarySub}>{CATEGORIES.find((c) => c.key === category)?.icon} {category}</Text>
            <Text style={styles.summarySub}>{venueName || 'Venue TBC'}</Text>
            <Text style={styles.summarySub}>{startsAt || 'Time TBC'}</Text>
            <Text style={[styles.summarySub, { color: colors.lime }]}>{isFree ? 'Free entry' : `TZS ${ticketPrice || '—'}`}</Text>
          </View>

          <TouchableOpacity
            style={styles.publishBtn}
            onPress={() => handleSave(true)}
            disabled={saving}
          >
            {saving ? <ActivityIndicator color={colors.bg} /> : <Text style={styles.publishBtnText}>Publish event 🚀</Text>}
          </TouchableOpacity>

          <TouchableOpacity style={styles.draftBtn} onPress={() => handleSave(false)} disabled={saving}>
            <Text style={styles.draftBtnText}>Save as draft</Text>
          </TouchableOpacity>
        </View>
      );
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => step > 0 ? setStep(step - 1) : navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>{step > 0 ? '← Back' : '✕'}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create event</Text>
        <Text style={styles.stepIndicator}>{step + 1}/{STEPS.length}</Text>
      </View>

      {/* Step dots */}
      <View style={styles.stepDots}>
        {STEPS.map((_, i) => (
          <View key={i} style={[styles.stepDot, i <= step && styles.stepDotActive, i === step && styles.stepDotCurrent]} />
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.stepTitle}>{STEPS[step]}</Text>
        {renderStep()}
      </ScrollView>

      {/* Next button */}
      {step < STEPS.length - 1 && (
        <View style={styles.footer}>
          <TouchableOpacity style={styles.nextBtn} onPress={() => setStep(step + 1)}>
            <Text style={styles.nextBtnText}>Next →</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 52, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  backBtn: { padding: 4 },
  backText: { fontSize: 14, color: colors.textMuted },
  headerTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  stepIndicator: { fontSize: 12, color: colors.textMuted },
  stepDots: { flexDirection: 'row', gap: 6, paddingHorizontal: 16, paddingVertical: 10 },
  stepDot: { flex: 1, height: 3, borderRadius: 2, backgroundColor: colors.border },
  stepDotActive: { backgroundColor: colors.limeDim },
  stepDotCurrent: { backgroundColor: colors.lime },
  scroll: { padding: 16, paddingBottom: 120 },
  stepTitle: { fontSize: 20, fontWeight: '700', color: colors.textPrimary, marginBottom: 20 },
  fieldLabel: { fontSize: 12, fontWeight: '600', color: colors.textMuted, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 14, fontSize: 14, color: colors.textPrimary, marginBottom: 16 },
  textarea: { height: 100, textAlignVertical: 'top' },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  catChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  catIcon: { fontSize: 14 },
  catLabel: { fontSize: 12, color: colors.textDim, fontWeight: '500' },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 14 },
  switchLabel: { fontSize: 14, color: colors.textPrimary, fontWeight: '500' },
  mapPicker: { height: 180, borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: colors.border, marginBottom: 16 },
  coverPicker: { height: 200, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  coverPickerText: { fontSize: 14, color: colors.textPrimary, fontWeight: '600' },
  coverPickerSub: { fontSize: 11, color: colors.textMuted, marginTop: 4 },
  changeCover: { alignItems: 'center', marginBottom: 16 },
  changeCoverText: { fontSize: 13, color: colors.lime },
  summaryCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 16, marginBottom: 20, gap: 6 },
  summaryTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary },
  summarySub: { fontSize: 13, color: colors.textMuted },
  publishBtn: { backgroundColor: colors.lime, borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginBottom: 12 },
  publishBtnText: { fontSize: 16, fontWeight: '700', color: colors.bg },
  draftBtn: { borderWidth: 1, borderColor: colors.border, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  draftBtnText: { fontSize: 14, color: colors.textMuted },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, paddingBottom: 36, backgroundColor: colors.bg, borderTopWidth: 1, borderTopColor: colors.border },
  nextBtn: { backgroundColor: colors.lime, borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  nextBtnText: { fontSize: 15, fontWeight: '700', color: colors.bg },
});

const darkMap = [
  { elementType: 'geometry', stylers: [{ color: '#0d0d18' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#555570' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1e1e2e' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#060614' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
];
