import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '../theme/colors';

// Auth screens
import SplashScreen from '../screens/auth/SplashScreen';
import PhoneInputScreen from '../screens/auth/PhoneInputScreen';
import OTPScreen from '../screens/auth/OTPScreen';

// Onboarding
import LocationScreen from '../screens/onboarding/LocationScreen';
import InterestsScreen from '../screens/onboarding/InterestsScreen';
import InstagramScreen from '../screens/onboarding/InstagramScreen';

// Main screens
import HomeScreen from '../screens/main/HomeScreen';
import MapScreen from '../screens/main/MapScreen';
import SearchScreen from '../screens/main/SearchScreen';
import SavedScreen from '../screens/main/SavedScreen';
import ProfileScreen from '../screens/main/ProfileScreen';

// Event screens
import EventDetailScreen from '../screens/events/EventDetailScreen';
import CreateEventScreen from '../screens/events/CreateEventScreen';
import OrganizerProfileScreen from '../screens/events/OrganizerProfileScreen';
import EditProfileScreen from '../screens/main/EditProfileScreen';
import NotificationsScreen from '../screens/NotificationsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const NAV_THEME = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.bg,
    card: colors.bg,
    text: colors.textPrimary,
    border: colors.border,
  },
};

const NAV_ITEMS = [
  { name: 'Home',  icon: '⌂', label: 'Home' },
  { name: 'Map',   icon: '◎', label: 'Map' },
  { name: 'Post',  icon: '＋', label: 'Post' },
  { name: 'Saved', icon: '♡', label: 'Saved' },
  { name: 'You',   icon: '○', label: 'You' },
];

function CustomTabBar({ state, descriptors, navigation }) {
  return (
    <View style={tabStyles.bar}>
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const item = NAV_ITEMS[index];
        const isPost = route.name === 'Post';

        return (
          <TouchableOpacity
            key={route.key}
            style={[tabStyles.item, isPost && tabStyles.postItem]}
            onPress={() => {
              if (!isFocused) {
                navigation.navigate(route.name);
              }
            }}
            activeOpacity={0.7}
          >
            {isPost ? (
              <View style={tabStyles.postBtn}>
                <Text style={tabStyles.postIcon}>+</Text>
              </View>
            ) : (
              <>
                <Text style={[tabStyles.icon, isFocused && tabStyles.iconActive]}>
                  {item.icon}
                </Text>
                <Text style={[tabStyles.label, isFocused && tabStyles.labelActive]}>
                  {item.label}
                </Text>
              </>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const tabStyles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
    paddingBottom: 24,
    paddingTop: 8,
  },
  item: { flex: 1, alignItems: 'center', gap: 2 },
  postItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  postBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.lime,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -8,
  },
  postIcon: { fontSize: 22, color: colors.bg, fontWeight: '300', lineHeight: 28 },
  icon: { fontSize: 18, color: colors.textMuted },
  iconActive: { color: colors.lime },
  label: { fontSize: 9, color: colors.textMuted },
  labelActive: { color: colors.lime },
});

function MainTabs() {
  return (
    <Tab.Navigator tabBar={(props) => <CustomTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Map" component={MapScreen} />
      <Tab.Screen name="Post" component={CreateEventScreen} />
      <Tab.Screen name="Saved" component={SavedScreen} />
      <Tab.Screen name="You" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function OnboardingStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Location" component={LocationScreen} />
      <Stack.Screen name="Interests" component={InterestsScreen} />
      <Stack.Screen name="Instagram" component={InstagramScreen} />
    </Stack.Navigator>
  );
}

export default function Navigation() {
  return (
    <NavigationContainer theme={NAV_THEME}>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="PhoneInput" component={PhoneInputScreen} />
        <Stack.Screen name="OTP" component={OTPScreen} />
        <Stack.Screen name="Onboarding" component={OnboardingStack} />
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen
          name="EventDetail"
          component={EventDetailScreen}
          options={{ animation: 'slide_from_bottom', presentation: 'modal' }}
        />
        <Stack.Screen name="CreateEvent" component={CreateEventScreen} options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="Search" component={SearchScreen} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        <Stack.Screen name="OrganizerProfile" component={OrganizerProfileScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
