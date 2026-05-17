import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- API Routes ---
  
  // Auth Mocks
  app.post('/api/auth/request-otp', (req, res) => {
    const { phone } = req.body;
    console.log(`[AUTH] Sending OTP to ${phone}`);
    res.json({ message: 'OTP sent' });
  });

  app.post('/api/auth/verify-otp', (req, res) => {
    const { phone, code } = req.body;
    res.json({ 
      token: 'mock_jwt_token', 
      user: { id: 'u1', phone, name: 'Guest User', city: 'Dar es Salaam' } 
    });
  });

  // Events Mocks
  app.get('/api/events', (req, res) => {
    // Return typical event list
    res.json([]);
  });

  app.get('/api/events/now-count', (req, res) => {
    res.json({ count: 3 });
  });

  app.post('/api/events', (req, res) => {
    const event = req.body;
    console.log('[EVENT] Created:', event.title);
    res.status(201).json({ id: Math.random().toString(36).substr(2, 9), ...event });
  });

  // --- Vite Middleware / Production Serving ---

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Zenvy Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
