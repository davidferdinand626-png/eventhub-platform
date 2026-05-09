const https = require('https');
const querystring = require('querystring');

const sendOTP = async (phoneNumber, code) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(`[SMS DEV] OTP for ${phoneNumber}: ${code}`);
    return { success: true };
  }

  const message = `Your Zenvy code is ${code}. Valid for ${process.env.OTP_EXPIRY_MINUTES || 10} minutes. Do not share this code.`;

  const postData = querystring.stringify({
    username: process.env.AT_USERNAME,
    to: phoneNumber,
    message,
    from: process.env.AT_SENDER_ID,
  });

  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'api.africastalking.com',
      path: '/version1/messaging',
      method: 'POST',
      headers: {
        apiKey: process.env.AT_API_KEY,
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(postData),
      },
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        const parsed = JSON.parse(data);
        const recipient = parsed.SMSMessageData?.Recipients?.[0];
        if (recipient?.status === 'Success') {
          resolve({ success: true });
        } else {
          reject(new Error(`SMS failed: ${recipient?.status || 'unknown'}`));
        }
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
};

module.exports = { sendOTP };
