import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { colors } from '../../theme/colors';
import { updateMe, uploadImage } from '../../services/api';
import { useAuthStore } from '../../store/authStore';

export default function EditProfileScreen({ navigation }) {
  const { user, updateUser } = useAuthStore();
  const queryClient = useQueryClient();

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [username, setUsername] = useState(user?.username || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [city, setCity] = useState(user?.city || 'Dar es Salaam');
  const [instagram, setInstagram] = useState(user?.instagram_handle || '');
  const [avatarUri, setAvatarUri] = useState(null);

  const mutation = useMutation({
    mutationFn: async () => {
      let avatar_url = user?.avatar_url;
      if (avatarUri) {
        avatar_url = await uploadImage(avatarUri, 'avatars');
      }
      return updateMe({
        full_name: fullName.trim(),
        username: username.trim().toLowerCase(),
        bio: bio.trim(),
        city: city.trim(),
        instagram_handle: instagram.replace('@', '').trim() || null,
        instagram_connected: !!instagram.trim(),
        avatar_url,
      });
    },
    onSuccess: (updated) => {
      updateUser(updated);
      queryClient.invalidateQueries(['me']);
      navigation.goBack();
    },
    onError: (err) => {
      Alert.alert('Error', err?.response?.data?.error || 'Could not save profile. Please try again.');
    },
  });

  const pickAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });
    if (!result.canceled) setAvatarUri(result.assets[0].uri);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
          <Text style={styles.headerBtnText}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit profile</Text>
        <TouchableOpacity
          onPress={() => mutation.mutate()}
          style={[styles.headerBtn, styles.saveBtn]}
          disabled={mutation.isPending}
        >
          {mutation.isPending
            ? <ActivityIndicator size="small" color={colors.bg} />
            : <Text style={styles.saveBtnText}>Save</Text>
          }
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <TouchableOpacity onPress={pickAvatar} style={styles.avatarWrap}>
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={styles.avatar} contentFit="cover" />
            ) : user?.avatar_url ? (
              <Image source={{ uri: user.avatar_url }} style={styles.avatar} contentFit="cover" />
            ) : (
              <LinearGradient colors={['#e8836a', '#c0587a']} style={styles.avatar} />
            )}
            <View style={styles.avatarOverlay}>
              <Text style={{ fontSize: 18 }}>📷</Text>
            </View>
          </TouchableOpacity>
          <Text style={styles.changePhotoText}>Change photo</Text>
        </View>

        {/* Fields */}
        <View style={styles.fields}>
          <Text style={styles.fieldLabel}>Full name</Text>
          <TextInput
            style={styles.input}
            value={fullName}
            onChangeText={setFullName}
            placeholder="Your name"
            placeholderTextColor={colors.textMuted}
            maxLength={80}
          />

          <Text style={styles.fieldLabel}>Username</Text>
          <View style={styles.usernameRow}>
            <Text style={styles.atSign}>@</Text>
            <TextInput
              style={[styles.input, styles.usernameInput]}
              value={username}
              onChangeText={(v) => setUsername(v.replace(/[^a-z0-9_]/gi, '').toLowerCase())}
              placeholder="username"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={30}
            />
          </View>

          <Text style={styles.fieldLabel}>Bio</Text>
          <TextInput
            style={[styles.input, styles.bioInput]}
            value={bio}
            onChangeText={setBio}
            placeholder="Tell Zenvy who you are..."
            placeholderTextColor={colors.textMuted}
            multiline
            maxLength={160}
          />

          <Text style={styles.fieldLabel}>City</Text>
          <TextInput
            style={styles.input}
            value={city}
            onChangeText={setCity}
            placeholder="Dar es Salaam"
            placeholderTextColor={colors.textMuted}
          />

          <Text style={styles.fieldLabel}>Instagram</Text>
          <View style={styles.usernameRow}>
            <Text style={styles.atSign}>@</Text>
            <TextInput
              style={[styles.input, styles.usernameInput]}
              value={instagram}
              onChangeText={(v) => setInstagram(v.replace('@', ''))}
              placeholder="your_handle"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
          <Text style={styles.hint}>Your Instagram shows on your public profile</Text>
        </View>
      </ScrollView>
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
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerBtn: { padding: 4, minWidth: 56 },
  headerBtnText: { fontSize: 14, color: colors.textMuted },
  headerTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  saveBtn: {
    backgroundColor: colors.lime,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    alignItems: 'center',
    minHeight: 32,
    justifyContent: 'center',
  },
  saveBtnText: { fontSize: 13, fontWeight: '700', color: colors.bg },
  scroll: { paddingHorizontal: 20, paddingBottom: 60 },
  avatarSection: { alignItems: 'center', paddingVertical: 24 },
  avatarWrap: { width: 88, height: 88, borderRadius: 44, overflow: 'hidden', position: 'relative' },
  avatar: { width: '100%', height: '100%' },
  avatarOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  changePhotoText: { fontSize: 13, color: colors.lime, marginTop: 8, fontWeight: '500' },
  fields: { gap: 4 },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
    marginTop: 16,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    color: colors.textPrimary,
  },
  bioInput: { height: 90, textAlignVertical: 'top' },
  usernameRow: { flexDirection: 'row', alignItems: 'center', gap: 0 },
  atSign: { fontSize: 16, color: colors.textMuted, paddingRight: 4, paddingTop: 2 },
  usernameInput: { flex: 1 },
  hint: { fontSize: 11, color: colors.textMuted, marginTop: 6 },
});
