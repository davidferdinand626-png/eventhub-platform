const { query } = require('../config/database');

exports.getMe = (req, res) => {
  const user = { ...req.user };
  delete user.fcm_token;
  res.json({ user });
};

exports.updateMe = async (req, res) => {
  const allowed = ['full_name', 'username', 'avatar_url', 'bio', 'city', 'instagram_handle', 'instagram_connected'];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }

  if (!Object.keys(updates).length) {
    return res.status(400).json({ error: 'No valid fields provided' });
  }

  // Username uniqueness check
  if (updates.username) {
    const existing = await query(
      'SELECT id FROM users WHERE username = $1 AND id != $2',
      [updates.username, req.user.id]
    );
    if (existing.rows.length) {
      return res.status(400).json({ error: 'Username already taken' });
    }
  }

  const keys = Object.keys(updates);
  const values = Object.values(updates);
  const setClause = keys.map((k, i) => `${k} = $${i + 1}`).join(', ');

  const result = await query(
    `UPDATE users SET ${setClause} WHERE id = $${keys.length + 1} RETURNING *`,
    [...values, req.user.id]
  );

  const user = result.rows[0];
  delete user.fcm_token;
  res.json({ user });
};

exports.updateInterests = async (req, res) => {
  const { categories } = req.body;
  if (!Array.isArray(categories)) {
    return res.status(400).json({ error: 'categories must be an array' });
  }

  const valid = ['nightlife', 'music', 'food', 'art', 'sports', 'outdoor', 'campus', 'tech'];
  const filtered = categories.filter((c) => valid.includes(c));

  await query('DELETE FROM user_interests WHERE user_id = $1', [req.user.id]);
  if (filtered.length) {
    const values = filtered.map((_, i) => `($${i * 2 + 1}, $${i * 2 + 2})`).join(', ');
    const params = filtered.flatMap((c) => [req.user.id, c]);
    await query(`INSERT INTO user_interests (user_id, category) VALUES ${values}`, params);
  }

  // Mark onboarding complete if first time
  await query(
    'UPDATE users SET onboarding_complete = TRUE WHERE id = $1',
    [req.user.id]
  );

  res.json({ categories: filtered });
};

exports.updateLocation = async (req, res) => {
  const { lat, lng } = req.body;
  if (lat === undefined || lng === undefined) {
    return res.status(400).json({ error: 'lat and lng are required' });
  }

  await query(
    `UPDATE users SET location_lat = $1, location_lng = $2, location_updated_at = NOW() WHERE id = $3`,
    [lat, lng, req.user.id]
  );

  res.json({ success: true });
};

exports.updateHostMode = async (req, res) => {
  const { is_host } = req.body;
  if (typeof is_host !== 'boolean') {
    return res.status(400).json({ error: 'is_host must be a boolean' });
  }

  const result = await query(
    'UPDATE users SET is_host = $1 WHERE id = $2 RETURNING *',
    [is_host, req.user.id]
  );

  const user = result.rows[0];
  delete user.fcm_token;
  res.json({ user });
};

exports.updateFcmToken = async (req, res) => {
  const { fcm_token } = req.body;
  if (!fcm_token) return res.status(400).json({ error: 'fcm_token is required' });

  await query('UPDATE users SET fcm_token = $1 WHERE id = $2', [fcm_token, req.user.id]);
  res.json({ success: true });
};

exports.getProfile = async (req, res) => {
  const { username } = req.params;
  const result = await query(
    `SELECT u.id, u.full_name, u.username, u.avatar_url, u.bio, u.city, u.is_host,
            u.instagram_handle, u.instagram_connected, u.created_at,
            (SELECT COUNT(*) FROM follows WHERE following_id = u.id) AS followers,
            (SELECT COUNT(*) FROM follows WHERE follower_id = u.id) AS following,
            (SELECT COUNT(*) FROM attendance WHERE user_id = u.id) AS attended_count,
            (SELECT COUNT(*) FROM events WHERE host_id = u.id AND is_published = TRUE) AS events_count
     FROM users u WHERE u.username = $1`,
    [username]
  );

  if (!result.rows.length) return res.status(404).json({ error: 'User not found' });

  const profile = result.rows[0];

  // Is the requester following this user?
  if (req.user) {
    const followCheck = await query(
      'SELECT 1 FROM follows WHERE follower_id = $1 AND following_id = $2',
      [req.user.id, profile.id]
    );
    profile.is_following = followCheck.rows.length > 0;
  }

  res.json({ user: profile });
};

exports.followUser = async (req, res) => {
  const { id } = req.params;
  if (id === req.user.id) return res.status(400).json({ error: 'Cannot follow yourself' });

  try {
    await query(
      'INSERT INTO follows (follower_id, following_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [req.user.id, id]
    );
    res.json({ success: true });
  } catch {
    res.status(400).json({ error: 'Could not follow user' });
  }
};

exports.unfollowUser = async (req, res) => {
  const { id } = req.params;
  await query('DELETE FROM follows WHERE follower_id = $1 AND following_id = $2', [req.user.id, id]);
  res.json({ success: true });
};

exports.getFollowing = async (req, res) => {
  const result = await query(
    `SELECT u.id, u.full_name, u.username, u.avatar_url, u.is_host
     FROM follows f JOIN users u ON u.id = f.following_id
     WHERE f.follower_id = $1
     ORDER BY f.created_at DESC`,
    [req.params.id]
  );
  res.json({ following: result.rows });
};
