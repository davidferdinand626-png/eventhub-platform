const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { query } = require('../config/database');
const { sendOTP } = require('../services/smsService');

const generateCode = () => Math.floor(100000 + Math.random() * 900000).toString();

const signToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '30d',
  });

exports.requestOTP = async (req, res) => {
  const { phone_number } = req.body;
  if (!phone_number) return res.status(400).json({ error: 'phone_number is required' });

  // Normalise to E.164 — assume TZ (+255) if bare 07xx
  let phone = phone_number.trim().replace(/\s+/g, '');
  if (phone.startsWith('07') || phone.startsWith('06')) {
    phone = '+255' + phone.slice(1);
  }

  const code = generateCode();
  const expiryMinutes = parseInt(process.env.OTP_EXPIRY_MINUTES || '10', 10);
  const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

  // Invalidate previous unused OTPs for this number
  await query(
    'UPDATE otps SET used = TRUE WHERE phone_number = $1 AND used = FALSE',
    [phone]
  );

  await query(
    'INSERT INTO otps (id, phone_number, code, expires_at) VALUES ($1, $2, $3, $4)',
    [uuidv4(), phone, code, expiresAt]
  );

  try {
    await sendOTP(phone, code);
    res.json({ success: true, message: 'OTP sent', phone_number: phone });
  } catch (err) {
    console.error('SMS error:', err);
    res.status(500).json({ error: 'Failed to send OTP. Please try again.' });
  }
};

exports.verifyOTP = async (req, res) => {
  const { phone_number, code } = req.body;
  if (!phone_number || !code) {
    return res.status(400).json({ error: 'phone_number and code are required' });
  }

  let phone = phone_number.trim().replace(/\s+/g, '');
  if (phone.startsWith('07') || phone.startsWith('06')) {
    phone = '+255' + phone.slice(1);
  }

  const result = await query(
    `SELECT * FROM otps
     WHERE phone_number = $1
       AND code = $2
       AND used = FALSE
       AND expires_at > NOW()
     ORDER BY created_at DESC
     LIMIT 1`,
    [phone, code]
  );

  if (!result.rows.length) {
    return res.status(400).json({ error: 'Invalid or expired code' });
  }

  await query('UPDATE otps SET used = TRUE WHERE id = $1', [result.rows[0].id]);

  // Upsert user
  let userResult = await query('SELECT * FROM users WHERE phone_number = $1', [phone]);
  let user;
  const isNew = !userResult.rows.length;

  if (isNew) {
    const userId = uuidv4();
    const insertResult = await query(
      `INSERT INTO users (id, phone_number) VALUES ($1, $2) RETURNING *`,
      [userId, phone]
    );
    user = insertResult.rows[0];
  } else {
    user = userResult.rows[0];
  }

  const token = signToken(user.id);
  res.json({
    token,
    user: sanitiseUser(user),
    is_new_user: isNew,
  });
};

exports.refreshToken = async (req, res) => {
  try {
    const payload = jwt.verify(req.body.token, process.env.JWT_SECRET, { ignoreExpiration: true });
    const result = await query('SELECT * FROM users WHERE id = $1', [payload.userId]);
    if (!result.rows.length) return res.status(401).json({ error: 'User not found' });
    const token = signToken(result.rows[0].id);
    res.json({ token });
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
};

const sanitiseUser = (user) => {
  const { ...safe } = user;
  delete safe.fcm_token;
  return safe;
};
