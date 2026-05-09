// Shared constants between backend and mobile

export const EVENT_CATEGORIES = [
  'nightlife', 'music', 'food', 'art', 'sports', 'outdoor', 'campus', 'tech',
];

export const EVENT_STATUSES = ['upcoming', 'live', 'ended', 'cancelled'];

export const NOTIFICATION_TYPES = [
  'reminder', 'event_update', 'new_host_event', 'attendance_prompt', 'follow',
];

export const ATTENDANCE_METHODS = ['location_prompt', 'qr_scan', 'manual'];

// Dar es Salaam city centre
export const DAR_CENTRE = { lat: -6.7924, lng: 39.2083 };

export const FEED_DEFAULTS = {
  radius_km: 15,
  limit: 20,
  live_buffer_minutes: 180, // events starting within 3h shown in "right now"
};
