const { query } = require('../config/database');

exports.getNotifications = async (req, res) => {
  const result = await query(
    `SELECT n.*, e.title AS event_title, e.cover_image_url AS event_image
     FROM notifications n
     LEFT JOIN events e ON e.id = n.event_id
     WHERE n.user_id = $1
     ORDER BY n.created_at DESC
     LIMIT 50`,
    [req.user.id]
  );

  const unread = result.rows.filter((n) => !n.read).length;
  res.json({ notifications: result.rows, unread_count: unread });
};

exports.markRead = async (req, res) => {
  await query(
    'UPDATE notifications SET read = TRUE WHERE id = $1 AND user_id = $2',
    [req.params.id, req.user.id]
  );
  res.json({ success: true });
};

exports.markAllRead = async (req, res) => {
  await query('UPDATE notifications SET read = TRUE WHERE user_id = $1 AND read = FALSE', [req.user.id]);
  res.json({ success: true });
};
