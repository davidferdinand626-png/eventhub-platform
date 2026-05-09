import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token on every request
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('zenvy_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const oldToken = await SecureStore.getItemAsync('zenvy_token');
        const { data } = await axios.post(`${BASE_URL}/auth/refresh-token`, { token: oldToken });
        await SecureStore.setItemAsync('zenvy_token', data.token);
        original.headers.Authorization = `Bearer ${data.token}`;
        return api(original);
      } catch {
        await SecureStore.deleteItemAsync('zenvy_token');
      }
    }
    return Promise.reject(error);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────
export const requestOTP = (phone_number) =>
  api.post('/auth/request-otp', { phone_number }).then((r) => r.data);

export const verifyOTP = (phone_number, code) =>
  api.post('/auth/verify-otp', { phone_number, code }).then((r) => r.data);

// ── Users ─────────────────────────────────────────────────────────────────
export const getMe = () => api.get('/users/me').then((r) => r.data.user);

export const updateMe = (data) => api.put('/users/me', data).then((r) => r.data.user);

export const updateInterests = (categories) =>
  api.put('/users/me/interests', { categories }).then((r) => r.data);

export const updateLocation = (lat, lng) =>
  api.put('/users/me/location', { lat, lng }).then((r) => r.data);

export const updateHostMode = (is_host) =>
  api.put('/users/me/host-mode', { is_host }).then((r) => r.data.user);

export const updateFcmToken = (fcm_token) =>
  api.put('/users/me/fcm-token', { fcm_token }).then((r) => r.data);

export const getUserProfile = (username) =>
  api.get(`/users/${username}/profile`).then((r) => r.data.user);

export const followUser = (id) => api.post(`/users/${id}/follow`).then((r) => r.data);
export const unfollowUser = (id) => api.delete(`/users/${id}/follow`).then((r) => r.data);

// ── Events ────────────────────────────────────────────────────────────────
export const getFeed = (params) => api.get('/events', { params }).then((r) => r.data.events);

export const getRightNow = (params) => api.get('/events/now', { params }).then((r) => r.data.events);

export const getMapEvents = (params) => api.get('/events/map', { params }).then((r) => r.data.events);

export const searchEvents = (params) => api.get('/events/search', { params }).then((r) => r.data.events);

export const getEvent = (id) => api.get(`/events/${id}`).then((r) => r.data.event);

export const getHostEvents = (userId) =>
  api.get(`/events/host/${userId}`).then((r) => r.data.events);

export const createEvent = (data) => api.post('/events', data).then((r) => r.data.event);

export const updateEvent = (id, data) => api.put(`/events/${id}`, data).then((r) => r.data.event);

export const publishEvent = (id) => api.put(`/events/${id}`, { is_published: true }).then((r) => r.data.event);

export const deleteEvent = (id) => api.delete(`/events/${id}`).then((r) => r.data);

export const getUploadUrl = (content_type, folder) =>
  api.post('/events/upload-url', { content_type, folder }).then((r) => r.data);

// ── Save / Reminder ───────────────────────────────────────────────────────
export const saveEvent = (id) => api.post(`/events/${id}/save`).then((r) => r.data);
export const unsaveEvent = (id) => api.delete(`/events/${id}/save`).then((r) => r.data);
export const toggleReminder = (id, enabled) =>
  api.put(`/events/${id}/reminder`, { enabled }).then((r) => r.data);

export const getSaved = () => api.get('/me/saved').then((r) => r.data.saved);
export const getAttended = () => api.get('/me/attended').then((r) => r.data.attended);

// ── RSVPs ─────────────────────────────────────────────────────────────────
export const rsvpEvent = (id) => api.post(`/events/${id}/rsvp`).then((r) => r.data);
export const removeRsvp = (id) => api.delete(`/events/${id}/rsvp`).then((r) => r.data);

// ── Attendance ────────────────────────────────────────────────────────────
export const confirmAttendance = (id) => api.post(`/events/${id}/attend`).then((r) => r.data);

// ── Notifications ─────────────────────────────────────────────────────────
export const getNotifications = () =>
  api.get('/notifications').then((r) => r.data);

export const markNotificationRead = (id) =>
  api.put(`/notifications/${id}/read`).then((r) => r.data);

export const markAllNotificationsRead = () =>
  api.put('/notifications/read-all').then((r) => r.data);

// ── File upload ───────────────────────────────────────────────────────────
export const uploadImage = async (uri, folder = 'events') => {
  const contentType = 'image/jpeg';
  const { uploadUrl, publicUrl } = await getUploadUrl(contentType, folder);

  const blob = await (await fetch(uri)).blob();
  await fetch(uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': contentType },
    body: blob,
  });

  return publicUrl;
};

export default api;
