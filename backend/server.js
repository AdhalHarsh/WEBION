import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import http from 'http';
import { Server } from 'socket.io';
import AgoraTokenPkg from 'agora-access-token';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
const allowedOriginSet = new Set(allowedOrigins);
const isDev = process.env.NODE_ENV !== 'production';
const liveRooms = new Map();
const { RtcRole, RtcTokenBuilder } = AgoraTokenPkg;

function isAllowedOrigin(origin) {
  if (!origin || allowedOriginSet.has(origin)) {
    return true;
  }

  if (!isDev) {
    return false;
  }

  try {
    const parsed = new URL(origin);
    return parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  } catch (_error) {
    return false;
  }
}

function getAudienceCount(channelName, io) {
  const room = io.sockets.adapter.rooms.get(channelName);
  return room ? room.size : 0;
}

function emitAudienceCount(channelName, io) {
  io.to(channelName).emit('live-audience-count', {
    channelName,
    count: getAudienceCount(channelName, io)
  });
}

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }
      return callback(new Error('CORS not allowed for this origin'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: false
  })
);
app.use(express.json({ limit: '10kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', message: 'AR Commerce API running' });
});

app.get('/api/live/token', (req, res) => {
  const appId = process.env.AGORA_APP_ID;
  const appCertificate = process.env.AGORA_APP_CERTIFICATE;
  const tokenExpiry = Number(process.env.AGORA_TOKEN_EXPIRY || 3600);
  const channelName = String(req.query.channel || '').trim();
  const role = String(req.query.role || 'audience').toLowerCase();
  const uid = Number(req.query.uid || Math.floor(Math.random() * 100000) + 1);

  if (!channelName) {
    return res.status(400).json({ message: 'channel query parameter is required' });
  }

  if (!appId || !appCertificate) {
    return res.status(500).json({
      message: 'Agora keys are missing. Set AGORA_APP_ID and AGORA_APP_CERTIFICATE in backend/.env'
    });
  }

  const agoraRole = role === 'host' ? RtcRole.PUBLISHER : RtcRole.SUBSCRIBER;
  const now = Math.floor(Date.now() / 1000);
  const privilegeExpiredTs = now + tokenExpiry;
  const token = RtcTokenBuilder.buildTokenWithUid(
    appId,
    appCertificate,
    channelName,
    uid,
    agoraRole,
    privilegeExpiredTs
  );

  return res.json({
    appId,
    channel: channelName,
    role,
    uid,
    token,
    expiresIn: tokenExpiry
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Socket CORS not allowed'));
    },
    methods: ['GET', 'POST']
  }
});

io.on('connection', (socket) => {
  socket.on('join-live', (payload = {}) => {
    const channelName = String(payload.channelName || '').trim();
    const userName = String(payload.userName || 'Guest').trim();
    const role = payload.role === 'host' ? 'host' : 'audience';

    if (!channelName) {
      socket.emit('live-error', { message: 'channelName is required' });
      return;
    }

    socket.join(channelName);
    socket.data.channelName = channelName;
    socket.data.userName = userName;
    socket.data.role = role;

    if (!liveRooms.has(channelName)) {
      liveRooms.set(channelName, { featuredProduct: null });
    }

    const roomState = liveRooms.get(channelName);
    socket.emit('live-state', {
      channelName,
      featuredProduct: roomState?.featuredProduct || null
    });

    io.to(channelName).emit('chat-message', {
      id: `${Date.now()}-${socket.id}`,
      type: 'system',
      userName: 'System',
      message: `${userName} joined the live stream`,
      createdAt: new Date().toISOString()
    });

    emitAudienceCount(channelName, io);
  });

  socket.on('webrtc-ready', (payload = {}) => {
    const channelName = socket.data.channelName;
    if (!channelName) return;
    socket.to(channelName).emit('webrtc-ready', { role: socket.data.role });
  });

  socket.on('webrtc-offer', (payload = {}) => {
    const channelName = socket.data.channelName;
    if (!channelName) return;
    socket.to(channelName).emit('webrtc-offer', { offer: payload.offer });
  });

  socket.on('webrtc-answer', (payload = {}) => {
    const channelName = socket.data.channelName;
    if (!channelName) return;
    socket.to(channelName).emit('webrtc-answer', { answer: payload.answer });
  });

  socket.on('webrtc-ice', (payload = {}) => {
    const channelName = socket.data.channelName;
    if (!channelName) return;
    socket.to(channelName).emit('webrtc-ice', { candidate: payload.candidate });
  });

  socket.on('chat-message', (payload = {}) => {
    const channelName = socket.data.channelName;
    if (!channelName) return;

    const message = String(payload.message || '').trim();
    if (!message) return;

    io.to(channelName).emit('chat-message', {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      type: 'chat',
      userName: socket.data.userName || 'Guest',
      role: socket.data.role || 'audience',
      message,
      createdAt: new Date().toISOString()
    });
  });

  socket.on('reaction', (payload = {}) => {
    const channelName = socket.data.channelName;
    if (!channelName) return;

    const reaction = String(payload.reaction || '').trim().toLowerCase();
    if (!['heart', 'fire', 'like'].includes(reaction)) return;

    io.to(channelName).emit('reaction', {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      reaction,
      userName: socket.data.userName || 'Guest',
      createdAt: new Date().toISOString()
    });
  });

  socket.on('feature-product', (payload = {}) => {
    const channelName = socket.data.channelName;
    if (!channelName) return;
    if (socket.data.role !== 'host') return;

    const featuredProduct = payload.featuredProduct || null;
    if (!liveRooms.has(channelName)) {
      liveRooms.set(channelName, { featuredProduct: null });
    }

    const roomState = liveRooms.get(channelName);
    roomState.featuredProduct = featuredProduct;

    io.to(channelName).emit('featured-product', {
      channelName,
      featuredProduct
    });
  });

  socket.on('disconnect', () => {
    const channelName = socket.data.channelName;
    if (!channelName) return;

    io.to(channelName).emit('chat-message', {
      id: `${Date.now()}-${socket.id}`,
      type: 'system',
      userName: 'System',
      message: `${socket.data.userName || 'Guest'} left the live stream`,
      createdAt: new Date().toISOString()
    });

    emitAudienceCount(channelName, io);
  });
});

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
