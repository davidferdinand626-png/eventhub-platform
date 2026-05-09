-- Enable PostGIS for geospatial queries
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ──────────────────────────────────────────
-- USERS
-- ──────────────────────────────────────────
CREATE TABLE users (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  phone_number     VARCHAR(20) UNIQUE NOT NULL,
  full_name        VARCHAR(100),
  username         VARCHAR(50) UNIQUE,
  avatar_url       TEXT,
  bio              TEXT,
  city             VARCHAR(100) DEFAULT 'Dar es Salaam',
  location_lat     DECIMAL(10, 8),
  location_lng     DECIMAL(11, 8),
  location_updated_at TIMESTAMPTZ,
  is_host          BOOLEAN DEFAULT FALSE,
  instagram_handle VARCHAR(60),
  instagram_connected BOOLEAN DEFAULT FALSE,
  fcm_token        TEXT,
  onboarding_complete BOOLEAN DEFAULT FALSE,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ──────────────────────────────────────────
-- USER INTERESTS
-- ──────────────────────────────────────────
CREATE TYPE event_category AS ENUM (
  'nightlife', 'music', 'food', 'art', 'sports', 'outdoor', 'campus', 'tech'
);

CREATE TABLE user_interests (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category   event_category NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, category)
);

-- ──────────────────────────────────────────
-- EVENTS
-- ──────────────────────────────────────────
CREATE TYPE event_status AS ENUM ('upcoming', 'live', 'ended', 'cancelled');

CREATE TABLE events (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  host_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title             VARCHAR(150) NOT NULL,
  description       TEXT,
  category          event_category NOT NULL,
  cover_image_url   TEXT,
  venue_name        VARCHAR(150),
  venue_address     TEXT,
  location          GEOGRAPHY(POINT, 4326),
  location_lat      DECIMAL(10, 8),
  location_lng      DECIMAL(11, 8),
  starts_at         TIMESTAMPTZ NOT NULL,
  ends_at           TIMESTAMPTZ NOT NULL,
  status            event_status DEFAULT 'upcoming',
  is_free           BOOLEAN DEFAULT TRUE,
  ticket_price      DECIMAL(10, 2),
  ticket_link       TEXT,
  dress_code        VARCHAR(100),
  age_limit         SMALLINT,
  max_capacity      INTEGER,
  is_published      BOOLEAN DEFAULT FALSE,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

-- Spatial index for fast "events near me" queries
CREATE INDEX idx_events_location ON events USING GIST(location);
CREATE INDEX idx_events_status ON events(status);
CREATE INDEX idx_events_starts_at ON events(starts_at);
CREATE INDEX idx_events_host_id ON events(host_id);
CREATE INDEX idx_events_category ON events(category);

-- ──────────────────────────────────────────
-- OTPs
-- ──────────────────────────────────────────
CREATE TABLE otps (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  phone_number VARCHAR(20) NOT NULL,
  code         VARCHAR(6) NOT NULL,
  expires_at   TIMESTAMPTZ NOT NULL,
  used         BOOLEAN DEFAULT FALSE,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_otps_phone ON otps(phone_number);

-- ──────────────────────────────────────────
-- SAVED EVENTS
-- ──────────────────────────────────────────
CREATE TABLE saved_events (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_id     UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  has_reminder BOOLEAN DEFAULT FALSE,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, event_id)
);

-- ──────────────────────────────────────────
-- REMINDERS
-- ──────────────────────────────────────────
CREATE TABLE reminders (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_id   UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  remind_at  TIMESTAMPTZ NOT NULL,
  sent       BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, event_id)
);

CREATE INDEX idx_reminders_remind_at ON reminders(remind_at) WHERE sent = FALSE;

-- ──────────────────────────────────────────
-- RSVPs
-- ──────────────────────────────────────────
CREATE TABLE rsvps (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_id   UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, event_id)
);

-- ──────────────────────────────────────────
-- ATTENDANCE
-- ──────────────────────────────────────────
CREATE TYPE attendance_method AS ENUM ('location_prompt', 'qr_scan', 'manual');

CREATE TABLE attendance (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_id       UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  confirmed_via  attendance_method DEFAULT 'location_prompt',
  confirmed_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, event_id)
);

-- ──────────────────────────────────────────
-- FOLLOWS
-- ──────────────────────────────────────────
CREATE TABLE follows (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  follower_id  UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  following_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(follower_id, following_id),
  CHECK(follower_id != following_id)
);

-- ──────────────────────────────────────────
-- NOTIFICATIONS
-- ──────────────────────────────────────────
CREATE TYPE notification_type AS ENUM (
  'reminder', 'event_update', 'new_host_event', 'attendance_prompt', 'follow'
);

CREATE TABLE notifications (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type       notification_type NOT NULL,
  title      VARCHAR(200) NOT NULL,
  body       TEXT NOT NULL,
  event_id   UUID REFERENCES events(id) ON DELETE SET NULL,
  read       BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id, read, created_at DESC);

-- ──────────────────────────────────────────
-- HELPERS: auto-update updated_at
-- ──────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER events_updated_at BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
