let admin;

const getAdmin = () => {
  if (!admin) {
    admin = require('firebase-admin');
    if (!admin.apps.length) {
      const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY || '{}');
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
    }
  }
  return admin;
};

const sendPush = async (fcmToken, title, body, data = {}) => {
  if (!fcmToken) return;

  if (process.env.NODE_ENV === 'development') {
    console.log(`[FCM DEV] Push to ${fcmToken.slice(0, 10)}...: ${title} — ${body}`);
    return;
  }

  try {
    const firebase = getAdmin();
    await firebase.messaging().send({
      token: fcmToken,
      notification: { title, body },
      data: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)])),
      android: { priority: 'high' },
      apns: { payload: { aps: { sound: 'default' } } },
    });
  } catch (err) {
    console.error('FCM send failed:', err.message);
  }
};

const sendPushToMany = async (tokens, title, body, data = {}) => {
  if (!tokens || tokens.length === 0) return;
  await Promise.allSettled(tokens.map((t) => sendPush(t, title, body, data)));
};

module.exports = { sendPush, sendPushToMany };
