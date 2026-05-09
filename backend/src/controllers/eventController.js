const { v4: uuidv4 } = require('uuid');
const { query } = require('../config/database');
const { sendPushToMany } = require('../services/fcmService');
const { getUploadUrl } = require('../services/storageService');

const EVENT_SELECT = `
  e.*,
  u.full_name AS host_name,
  u.username AS host_username,
  u.avatar_url AS host_avatar,
  u.instagram_handle AS host_instagram,
  (SELECT COUNT(*) FROM rsvps r WHERE r.event_id = e.id) AS rsvp_count,
  (SELECT COUNT(*) FROM saved_events s WHERE s.event_id = e.id) AS save_count,
  (SELECT COUNT(*) FROM attendance a WHERE a.event_id = e.id) AS attendance_count
`;

exports.getFeed = async (req, res) => {
  const { lat, lng, radius_km = 15, limit = 20, offset = 0 } = req.query;

  // If no location, fall back to Dar es Salaam centre
  const userLat = parseFloat(lat) || -6.7924;
  const userLng = parseFloat(lng) || 39.2083;
  const radiusM = parseFloat(radius_km) * 1000;

  // Get user interests for personalisation
  let categories = [];
  if (req.user) {
    const intResult = await query(
      'SELECT category FROM user_interests WHERE user_id = $1',
      [req.user.id]
    );
    categories = intResult.rows.map((r) => r.category);
  }

  const result = await query(
    `SELECT ${EVENT_SELECT},
            ST_Distance(e.location::geography, ST_SetSRID(ST_MakePoint($2, $1), 4326)::geography) AS distance_m,
            CASE WHEN si.event_id IS NOT NULL THEN TRUE ELSE FALSE END AS is_saved,
            CASE WHEN rv.event_id IS NOT NULL THEN TRUE ELSE FALSE END AS has_rsvp
     FROM events e
     JOIN users u ON u.id = e.host_id
     LEFT JOIN saved_events si ON si.event_id = e.id AND si.user_id = $5
     LEFT JOIN rsvps rv ON rv.event_id = e.id AND rv.user_id = $5
     WHERE e.is_published = TRUE
       AND e.status != 'cancelled'
       AND e.ends_at > NOW()
       AND (e.location IS NULL OR ST_DWithin(
         e.location::geography,
         ST_SetSRID(ST_MakePoint($2, $1), 4326)::geography,
         $3
       ))
     ORDER BY
       CASE WHEN e.status = 'live' THEN 0 ELSE 1 END,
       ${categories.length ? `CASE WHEN e.category = ANY($6::event_category[]) THEN 0 ELSE 1 END,` : ''}
       distance_m ASC,
       e.starts_at ASC
     LIMIT $4 OFFSET ${offset}`,
    categories.length
      ? [userLat, userLng, radiusM, limit, req.user?.id || null, `{${categories.join(',')}}`]
      : [userLat, userLng, radiusM, limit, req.user?.id || null]
  );

  res.json({ events: result.rows, total: result.rows.length });
};

exports.getRightNow = async (req, res) => {
  const { lat, lng } = req.query;
  const userLat = parseFloat(lat) || -6.7924;
  const userLng = parseFloat(lng) || 39.2083;

  const result = await query(
    `SELECT ${EVENT_SELECT},
            ST_Distance(e.location::geography, ST_SetSRID(ST_MakePoint($2, $1), 4326)::geography) AS distance_m
     FROM events e
     JOIN users u ON u.id = e.host_id
     WHERE e.is_published = TRUE
       AND (e.status = 'live' OR (e.status = 'upcoming' AND e.starts_at <= NOW() + INTERVAL '3 hours'))
       AND e.ends_at > NOW()
     ORDER BY
       CASE WHEN e.status = 'live' THEN 0 ELSE 1 END,
       e.starts_at ASC
     LIMIT 20`,
    [userLat, userLng]
  );

  res.json({ events: result.rows });
};

exports.getMapEvents = async (req, res) => {
  const { sw_lat, sw_lng, ne_lat, ne_lng } = req.query;
  if (!sw_lat || !sw_lng || !ne_lat || !ne_lng) {
    return res.status(400).json({ error: 'Bounding box coordinates required' });
  }

  const result = await query(
    `SELECT e.id, e.title, e.category, e.status, e.starts_at, e.ends_at,
            e.location_lat, e.location_lng, e.venue_name, e.is_free, e.ticket_price,
            (SELECT COUNT(*) FROM rsvps r WHERE r.event_id = e.id) AS rsvp_count
     FROM events e
     WHERE e.is_published = TRUE
       AND e.status != 'cancelled'
       AND e.ends_at > NOW()
       AND e.location IS NOT NULL
       AND ST_Within(
         e.location::geometry,
         ST_MakeEnvelope($1, $2, $3, $4, 4326)
       )
     LIMIT 100`,
    [sw_lng, sw_lat, ne_lng, ne_lat]
  );

  res.json({ events: result.rows });
};

exports.getEvent = async (req, res) => {
  const result = await query(
    `SELECT ${EVENT_SELECT},
            CASE WHEN si.event_id IS NOT NULL THEN TRUE ELSE FALSE END AS is_saved,
            CASE WHEN rv.event_id IS NOT NULL THEN TRUE ELSE FALSE END AS has_rsvp,
            CASE WHEN si.has_reminder THEN TRUE ELSE FALSE END AS has_reminder
     FROM events e
     JOIN users u ON u.id = e.host_id
     LEFT JOIN saved_events si ON si.event_id = e.id AND si.user_id = $2
     LEFT JOIN rsvps rv ON rv.event_id = e.id AND rv.user_id = $2
     WHERE e.id = $1`,
    [req.params.id, req.user?.id || null]
  );

  if (!result.rows.length) return res.status(404).json({ error: 'Event not found' });
  res.json({ event: result.rows[0] });
};

exports.searchEvents = async (req, res) => {
  const { q, category, date_filter, free_only, lat, lng, radius_km = 50, limit = 20 } = req.query;

  const userLat = parseFloat(lat) || -6.7924;
  const userLng = parseFloat(lng) || 39.2083;

  let where = ['e.is_published = TRUE', "e.status != 'cancelled'", 'e.ends_at > NOW()'];
  const params = [userLat, userLng];
  let paramIdx = 3;

  if (q) {
    where.push(`(e.title ILIKE $${paramIdx} OR e.description ILIKE $${paramIdx} OR e.venue_name ILIKE $${paramIdx})`);
    params.push(`%${q}%`);
    paramIdx++;
  }
  if (category) {
    where.push(`e.category = $${paramIdx}::event_category`);
    params.push(category);
    paramIdx++;
  }
  if (free_only === 'true') {
    where.push('e.is_free = TRUE');
  }
  if (date_filter === 'tonight') {
    where.push(`e.starts_at::date = CURRENT_DATE`);
  } else if (date_filter === 'weekend') {
    where.push(`e.starts_at BETWEEN date_trunc('week', NOW()) + INTERVAL '5 days' AND date_trunc('week', NOW()) + INTERVAL '7 days'`);
  } else if (date_filter === 'this_week') {
    where.push(`e.starts_at BETWEEN NOW() AND date_trunc('week', NOW()) + INTERVAL '7 days'`);
  }

  params.push(parseFloat(radius_km) * 1000);
  where.push(`(e.location IS NULL OR ST_DWithin(e.location::geography, ST_SetSRID(ST_MakePoint($2, $1), 4326)::geography, $${paramIdx}))`);
  paramIdx++;

  params.push(parseInt(limit, 10));

  const result = await query(
    `SELECT ${EVENT_SELECT},
            ST_Distance(e.location::geography, ST_SetSRID(ST_MakePoint($2, $1), 4326)::geography) AS distance_m
     FROM events e
     JOIN users u ON u.id = e.host_id
     WHERE ${where.join(' AND ')}
     ORDER BY e.starts_at ASC
     LIMIT $${paramIdx}`,
    params
  );

  res.json({ events: result.rows });
};

exports.getHostEvents = async (req, res) => {
  const result = await query(
    `SELECT ${EVENT_SELECT}
     FROM events e
     JOIN users u ON u.id = e.host_id
     WHERE e.host_id = $1
       AND e.is_published = TRUE
     ORDER BY e.starts_at DESC`,
    [req.params.userId]
  );
  res.json({ events: result.rows });
};

exports.createEvent = async (req, res) => {
  const {
    title, description, category, venue_name, venue_address,
    lat, lng, starts_at, ends_at, is_free, ticket_price, ticket_link,
    dress_code, age_limit, max_capacity, cover_image_url,
  } = req.body;

  if (!title || !category || !starts_at || !ends_at) {
    return res.status(400).json({ error: 'title, category, starts_at, ends_at are required' });
  }

  const id = uuidv4();
  const locationParam = lat && lng
    ? `ST_SetSRID(ST_MakePoint(${parseFloat(lng)}, ${parseFloat(lat)}), 4326)`
    : 'NULL';

  const result = await query(
    `INSERT INTO events (
       id, host_id, title, description, category, venue_name, venue_address,
       location, location_lat, location_lng, starts_at, ends_at,
       is_free, ticket_price, ticket_link, dress_code, age_limit, max_capacity,
       cover_image_url, is_published
     ) VALUES (
       $1, $2, $3, $4, $5::event_category, $6, $7,
       ${locationParam}, $8, $9, $10, $11,
       $12, $13, $14, $15, $16, $17,
       $18, FALSE
     ) RETURNING *`,
    [
      id, req.user.id, title, description, category, venue_name, venue_address,
      lat || null, lng || null, starts_at, ends_at,
      is_free ?? true, ticket_price || null, ticket_link || null,
      dress_code || null, age_limit || null, max_capacity || null,
      cover_image_url || null,
    ]
  );

  res.status(201).json({ event: result.rows[0] });
};

exports.updateEvent = async (req, res) => {
  const { id } = req.params;
  const eventResult = await query('SELECT * FROM events WHERE id = $1', [id]);
  if (!eventResult.rows.length) return res.status(404).json({ error: 'Event not found' });
  if (eventResult.rows[0].host_id !== req.user.id) {
    return res.status(403).json({ error: 'Not your event' });
  }

  const allowed = [
    'title', 'description', 'venue_name', 'venue_address', 'starts_at', 'ends_at',
    'is_free', 'ticket_price', 'ticket_link', 'dress_code', 'age_limit',
    'max_capacity', 'cover_image_url', 'is_published',
  ];

  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }

  if (!Object.keys(updates).length) {
    return res.status(400).json({ error: 'No valid fields provided' });
  }

  const keys = Object.keys(updates);
  const values = Object.values(updates);
  const setClause = keys.map((k, i) => `${k} = $${i + 1}`).join(', ');

  const result = await query(
    `UPDATE events SET ${setClause} WHERE id = $${keys.length + 1} RETURNING *`,
    [...values, id]
  );

  // Notify saved users of the update
  if (updates.is_published || updates.starts_at || updates.venue_address) {
    const savedUsers = await query(
      `SELECT u.fcm_token FROM saved_events s
       JOIN users u ON u.id = s.user_id
       WHERE s.event_id = $1 AND u.fcm_token IS NOT NULL`,
      [id]
    );
    const tokens = savedUsers.rows.map((r) => r.fcm_token);
    if (tokens.length) {
      await sendPushToMany(
        tokens,
        'Event updated',
        `${result.rows[0].title} has been updated by the host`,
        { event_id: id, type: 'event_update' }
      );
    }
  }

  res.json({ event: result.rows[0] });
};

exports.deleteEvent = async (req, res) => {
  const { id } = req.params;
  const eventResult = await query('SELECT * FROM events WHERE id = $1', [id]);
  if (!eventResult.rows.length) return res.status(404).json({ error: 'Event not found' });
  if (eventResult.rows[0].host_id !== req.user.id) {
    return res.status(403).json({ error: 'Not your event' });
  }

  await query("UPDATE events SET status = 'cancelled', is_published = FALSE WHERE id = $1", [id]);
  res.json({ success: true });
};

exports.rsvpEvent = async (req, res) => {
  const { id } = req.params;
  await query(
    'INSERT INTO rsvps (user_id, event_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
    [req.user.id, id]
  );
  res.json({ success: true });
};

exports.removeRsvp = async (req, res) => {
  await query('DELETE FROM rsvps WHERE user_id = $1 AND event_id = $2', [req.user.id, req.params.id]);
  res.json({ success: true });
};

exports.getRsvps = async (req, res) => {
  const { id } = req.params;
  const event = await query('SELECT host_id FROM events WHERE id = $1', [id]);
  if (!event.rows.length) return res.status(404).json({ error: 'Event not found' });
  if (event.rows[0].host_id !== req.user.id) {
    return res.status(403).json({ error: 'Only the host can view RSVPs' });
  }

  const result = await query(
    `SELECT u.id, u.full_name, u.username, u.avatar_url, r.created_at
     FROM rsvps r JOIN users u ON u.id = r.user_id
     WHERE r.event_id = $1 ORDER BY r.created_at DESC`,
    [id]
  );
  res.json({ rsvps: result.rows, count: result.rows.length });
};

exports.confirmAttendance = async (req, res) => {
  const { id } = req.params;
  await query(
    `INSERT INTO attendance (user_id, event_id, confirmed_via)
     VALUES ($1, $2, 'location_prompt') ON CONFLICT DO NOTHING`,
    [req.user.id, id]
  );
  res.json({ success: true });
};

exports.getUploadUrl = async (req, res) => {
  const { content_type = 'image/jpeg', folder = 'events' } = req.body;
  try {
    const urls = await getUploadUrl(folder, content_type);
    res.json(urls);
  } catch (err) {
    res.status(500).json({ error: 'Could not generate upload URL' });
  }
};
