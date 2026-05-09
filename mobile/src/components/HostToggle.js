import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, Alert } from 'react-native';
import { colors } from '../theme/colors';
import { updateHostMode } from '../services/api';
import { useAuthStore } from '../store/authStore';

export default function HostToggle() {
  const { user, updateUser } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const isHost = user?.is_host || false;

  const toggle = async () => {
    if (loading) return;

    if (!isHost) {
      Alert.alert(
        'Become a host',
        'You can start posting events on Zenvy. Anyone can find and attend your events.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Enable host mode', onPress: () => performToggle(true) },
        ]
      );
    } else {
      performToggle(false);
    }
  };

  const performToggle = async (newVal) => {
    setLoading(true);
    try {
      const updated = await updateHostMode(newVal);
      updateUser({ is_host: updated.is_host });
    } catch {
      Alert.alert('Error', 'Could not update host mode. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <TouchableOpacity
      style={[styles.card, isHost && styles.cardOn]}
      onPress={toggle}
      activeOpacity={0.9}
    >
      <View style={[styles.iconWrap, isHost && styles.iconWrapOn]}>
        <Text style={{ fontSize: 18 }}>📅</Text>
      </View>
      <View style={styles.text}>
        <Text style={styles.title}>{isHost ? 'Host mode' : 'Become a host'}</Text>
        <Text style={[styles.sub, isHost && styles.subOn]}>
          {isHost ? 'Active · you can post events' : 'Post events on Zenvy'}
        </Text>
      </View>
      <Switch
        value={isHost}
        onValueChange={toggle}
        trackColor={{ false: colors.border, true: colors.lime }}
        thumbColor={isHost ? colors.bg : '#fff'}
        disabled={loading}
        style={styles.switch}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: '#111',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 12,
  },
  cardOn: {
    borderColor: colors.limeBorder,
    backgroundColor: colors.limeDim,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapOn: { backgroundColor: `${colors.lime}22` },
  text: { flex: 1 },
  title: { fontSize: 13, fontWeight: '600', color: colors.textPrimary },
  sub: { fontSize: 10, color: colors.textMuted, marginTop: 1 },
  subOn: { color: colors.lime },
  switch: { transform: [{ scaleX: 0.85 }, { scaleY: 0.85 }] },
});
