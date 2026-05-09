const cron = require('node-cron');
const { query } = require('../config/database');
const { sendPush, sendPushToMany } = require('../services/fcmService');

// Every 5 minutes: flip event statuses
cron.schedule('*/5 * * * *', async () => {
  try {
    // upcoming → live
    await query(`
      UPDATE events SET status = 'live'
      WHERE status = 'upcoming'
        AND is_published = TRUE
        AND starts_at <= NOW()
        AND ends_at > NOW()
    `);

    // live → ended
    await query(`
      UPDATE events SET status = 'ended'
      WHERE status = 'live'
        AND ends_at <= NOW()
    `);
  } catch (err) {
    console.error('[Job] Event status updater error:', err.message);
  }
});

// Every 10 minutes: send pending reminders
cron.schedule('*/10 * * * *', async () => {
  try {
    const result = await query(`
      SELECT r.id, r.user_id, r.event_id, u.fcm_token, e.title, e.starts_at
      FROM reminders r
      JOIN users u ON u.id = r.user_id
      JOIN events e ON e.id = r.event_id
      WHERE r.sent = FALSE
        AND r.remind_at <= NOW() + INTERVAL '10 minutes'
        AND u.fcm_token IS NOT NULL
        AND e.status = 'upcoming'
    `);

    for (const reminder of result.rows) {
      const startsIn = Math.round(
        (new Date(reminder.starts_at) - Date.now()) / 60000
      );
      const timeStr = startsIn <= 0 ? 'starting now' : `starts in ${startsIn} min`;
      await sendPush(
        reminder.fcm_token,
        reminder.title,
        `Reminder — ${timeStr}`,
        { event_id: reminder.event_id, type: 'reminder' }
      );
      await query('UPDATE reminders SET sent = TRUE WHERE id = $1', [reminder.id]);
    }
  } catch (err) {
    console.error('[Job] Reminder sender error:', err.message);
  }
});

// Every 15 minutes: attendance prompts for recently ended events
cron.schedule('*/15 * * * *', async () => {
  try {
    const endedEvents = await query(`
      SELECT e.id, e.title, e.location_lat, e.location_lng
      FROM events e
      WHERE e.status = 'ended'
        AND e.ends_at BETWEEN NOW() - INTERVAL '30 minutes' AND NOW()
        AND e.location IS NOT NULL
    `);

    for (const event of endedEvents.rows) {
      // Find RSVPd users who were near the venue and haven't confirmed yet
      const users = await query(`
        SELECT u.id, u.fcm_token, u.location_lat, u.location_lng
        FROM rsvps rv
        JOIN users u ON u.id = rv.user_id
        WHERE rv.event_id = $1
          AND u.fcm_token IS NOT NULL
          AND NOT EXISTS (
            SELECT 1 FROM attendance a WHERE a.user_id = u.id AND a.event_id = $1
          )
          AND u.location_lat IS NOT NULL
          AND u.location_lng IS NOT NULL
          AND (
            6371000 * acos(
              cos(radians($2)) * cos(radians(u.location_lat)) *
              cos(radians(u.location_lng) - radians($3)) +
              sin(radians($2)) * sin(radians(u.location_lat))
            )
          ) <= ${process.env.ATTENDANCE_RADIUS_METERS || 500}
      `, [event.id, event.location_lat, event.location_lng]);

      const tokens = users.rows.map((u) => u.fcm_token);
      if (tokens.length) {
        await sendPushToMany(
          tokens,
          `Were you at ${event.title}?`,
          'Tap to confirm your attendance and build your night-out history.',
          { event_id: event.id, type: 'attendance_prompt' }
        );
      }
    }
  } catch (err) {
    console.error('[Job] Attendance prompt error:', err.message);
  }
});

console.log('[Jobs] All background jobs scheduled.');
