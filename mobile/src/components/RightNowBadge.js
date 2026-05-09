import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { colors } from '../theme/colors';

export default function RightNowBadge({ count }) {
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.6, duration: 900, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.dotWrap}>
        <Animated.View style={[styles.dotPulse, { transform: [{ scale: pulse }] }]} />
        <View style={styles.dot} />
      </View>
      <Text style={styles.text}>Right now</Text>
      {count != null && (
        <Text style={styles.count}>{count} nearby</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.redDim,
    borderWidth: 1,
    borderColor: colors.redBorder,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginHorizontal: 16,
    marginBottom: 10,
    gap: 6,
  },
  dotWrap: { width: 10, height: 10, alignItems: 'center', justifyContent: 'center' },
  dot: {
    width: 6, height: 6, borderRadius: 3, backgroundColor: colors.red,
    position: 'absolute',
  },
  dotPulse: {
    width: 6, height: 6, borderRadius: 3,
    backgroundColor: colors.red,
    opacity: 0.3,
  },
  text: { fontSize: 11, color: colors.redText, fontWeight: '600', letterSpacing: 0.5 },
  count: { fontSize: 11, color: colors.textMuted, marginLeft: 'auto' },
});
