const { query } = require('../config/database');

exports.saveEvent = async (req, res) => {
  const { id } = req.params;
  await query(
    'INSERT INTO saved_events (user_id, event_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
    [req.user.id, id]
  );
  res.json({ success: true });
};

exports.unsaveEvent = async (req, res) => {
  await query('DELETE FROM saved_events WHERE user_id = $1 AND event_id = $2', [req.user.id, req.params.id]);
  res.json({ success: true });
};

exports.toggleReminder = async (req, res) => {
  const { id } = req.params;
  const { enabled } = req.body;

  if (!enabled) {
    await query('DELETE FROM reminders WHERE user_id = $1 AND event_id = $2', [req.user.id, id]);
    await query('UPDATE saved_events SET has_reminder = FALSE WHERE user_id = $1 AND event_id = $2', [req.user.id, id]);
    return res.json({ reminder: false });
  }

  const eventResult = await query('SELECT starts_at FROM events WHERE id = $1', [id]);
  if (!eventResult.rows.length) return res.status(404).json({ error: 'Event not found' });

  const startsAt = new Date(eventResult.rows[0].starts_at);
  const remindAt = new Date(startsAt.getTime() - 2 * 60 * 60 * 1000); // 2 hours before

  await query(
    `INSERT INTO reminders (user_id, event_id, remind_at)
     VALUES ($1, $2, $3)
     ON CONFLICT (user_id, event_id) DO UPDATE SET remind_at = $3, sent = FALSE`,
    [req.user.id, id, remindAt]
  );

  await query(
    `UPDATE saved_events SET has_reminder = TRUE WHERE user_id = $1 AND event_id = $2`,
    [req.user.id, id]
  );

  res.json({ reminder: true, remind_at: remindAt });
};

exports.getSaved = async (req, res) => {
  const result = await query(
    `SELECT e.*,
            u.full_name AS host_name, u.username AS host_username, u.avatar_url AS host_avatar,
            s.has_reminder,
            (SELECT COUNT(*) FROM rsvps r WHERE r.event_id = e.id) AS rsvp_count
     FROM saved_events s
     JOIN events e ON e.id = s.event_id
     JOIN users u ON u.id = e.host_id
     WHERE s.user_id = $1
       AND e.status != 'cancelled'
     ORDER BY e.starts_at ASC`,
    [req.user.id]
  );

  res.json({ saved: result.rows });
};

exports.getAttended = async (req, res) => {
  const result = await query(
    `SELECT e.*,
            u.full_name AS host_name, u.username AS host_username, u.avatar_url AS host_avatar,
            a.confirmed_at
     FROM attendance a
     JOIN events e ON e.id = a.event_id
     JOIN users u ON u.id = e.host_id
     WHERE a.user_id = $1
     ORDER BY a.confirmed_at DESC`,
    [req.user.id]
  );

  res.json({ attended: result.rows });
};
