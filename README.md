# Zenvy

Event discovery platform for Dar es Salaam, Tanzania.

**zen**vy — find your night.

## Stack

| Layer | Tech |
|---|---|
| Mobile | React Native + Expo |
| Backend | Node.js + Express |
| Database | PostgreSQL + PostGIS |
| Auth | Phone OTP via Africa's Talking |
| Push | Firebase Cloud Messaging |
| Storage | Cloudflare R2 |
| Maps | Google Maps (react-native-maps) |
| State | Zustand + React Query |

## Structure

```
zenvy/
├── mobile/          React Native Expo app
├── backend/         Node.js Express API
├── shared/          Shared constants and types
└── migrations/      SQL migration files (inside backend/)
```

## Quick start

### Backend

```bash
cd backend
cp .env.example .env   # fill in your values
npm install
npm run migrate        # run database schema
npm run dev            # starts on port 3000
```

### Mobile

```bash
cd mobile
npm install
npx expo start         # scan QR with Expo Go
```

Set `EXPO_PUBLIC_API_URL` in mobile to point to your backend.

## Key features

- **Home feed** — location-aware event feed sorted by proximity + interests
- **Right Now** — live events and events starting within 3 hours
- **Map view** — Mapbox-style dark map with event pins
- **Search** — filter by category, date, and free/paid
- **Save + reminder** — bookmark events and get a push 2h before
- **RSVP** — declare intent, see who else is going
- **Attendance** — GPS-verified post-event history
- **Host mode** — any user can become an event host
- **Notifications** — reminders, event updates, attendance prompts

## Background jobs

| Job | Schedule | What it does |
|---|---|---|
| Event status updater | Every 5 min | Flips upcoming→live→ended |
| Reminder sender | Every 10 min | Sends push for upcoming reminders |
| Attendance prompt | Every 15 min | Prompts RSVPd users who were near a just-ended event |

## API reference

Base: `http://localhost:3000/api`

### Auth
- `POST /auth/request-otp`
- `POST /auth/verify-otp`
- `POST /auth/refresh-token`

### Events
- `GET /events` — personalised feed (requires lat/lng query params)
- `GET /events/now` — right now events
- `GET /events/map` — events in bounding box
- `GET /events/search` — search with filters
- `GET /events/:id`
- `POST /events` — create (host only)
- `PUT /events/:id` — edit (host + owner only)
- `DELETE /events/:id` — cancel

### Users
- `GET /users/me`
- `PUT /users/me`
- `PUT /users/me/interests`
- `PUT /users/me/location`
- `PUT /users/me/host-mode`

Full route list in `backend/src/routes/`.
