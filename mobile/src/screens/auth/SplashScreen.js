import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../theme/colors';
import { useAuthStore } from '../../store/authStore';
import { getMe } from '../../services/api';

export default function SplashScreen({ navigation }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const { isAuthenticated, hydrate, login, isLoading } = useAuthStore();

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }),
    ]).start();

    const init = async () => {
      await hydrate();
    };
    init();
  }, []);

  useEffect(() => {
    if (isLoading) return;

    const timer = setTimeout(async () => {
      if (isAuthenticated) {
        try {
          const user = await getMe();
          useAuthStore.getState().setUser(user);
          if (!user.onboarding_complete) {
            navigation.replace('Onboarding');
          } else {
            navigation.replace('Main');
          }
        } catch {
          navigation.replace('PhoneInput');
        }
      } else {
        navigation.replace('PhoneInput');
      }
    }, 1600);

    return () => clearTimeout(timer);
  }, [isLoading, isAuthenticated]);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0a0a0f', '#0d0d1a', '#0a0a0f']}
        style={StyleSheet.absoluteFill}
      />
      <Animated.View style={{ opacity: fadeAnim, transform: [{ scale: scaleAnim }] }}>
        <Text style={styles.logo}>
          zen<Text style={styles.logoAccent}>vy</Text>
        </Text>
        <Text style={styles.tagline}>find your night</Text>
      </Animated.View>

      <View style={styles.bottom}>
        <Text style={styles.city}>Dar es Salaam</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    fontSize: 52,
    color: colors.textPrimary,
    fontWeight: '300',
    letterSpacing: -1,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  logoAccent: { color: colors.lime },
  tagline: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 8,
    letterSpacing: 0.5,
  },
  bottom: {
    position: 'absolute',
    bottom: 48,
    alignItems: 'center',
  },
  city: {
    fontSize: 11,
    color: colors.textMuted,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
});
