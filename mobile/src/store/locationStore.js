import { create } from 'zustand';
import * as Location from 'expo-location';
import { updateLocation } from '../services/api';

export const useLocationStore = create((set, get) => ({
  coords: null,           // { lat, lng }
  permissionStatus: null, // 'granted' | 'denied' | 'undetermined'
  isLoading: false,

  requestAndFetch: async () => {
    set({ isLoading: true });
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      set({ permissionStatus: status });

      if (status !== 'granted') {
        set({ isLoading: false });
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const coords = {
        lat: location.coords.latitude,
        lng: location.coords.longitude,
      };

      set({ coords, isLoading: false });

      // Sync to server (best-effort)
      updateLocation(coords.lat, coords.lng).catch(() => {});
    } catch {
      set({ isLoading: false });
    }
  },

  // Dar es Salaam centre as fallback
  getCoords: () => get().coords || { lat: -6.7924, lng: 39.2083 },
}));
