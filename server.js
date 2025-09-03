const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const compression = require('compression');
const helmet = require('helmet');
const pino = require('pino');

const app = express();
const server = http.createServer(app);

// Socket.IO with explicit CORS for demo
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

const logger = pino({ level: process.env.LOG_LEVEL || 'info' });

const PORT = process.env.PORT || 3000;

// Middlewares that help scalability (tiny but meaningful)
app.use(helmet());
app.use(compression());
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '1h' }));

// Basic health/metrics endpoints
let connections = 0;
app.get('/health', (req, res) => res.json({ status: 'ok', connections }));
app.get('/info', (req, res) => res.json({ node: process.version, pid: process.pid }));

io.on('connection', (socket) => {
  connections++;
  logger.info({ id: socket.id }, 'client connected');

  // Join a room (namespace-like grouping) for scalability/fan-out control
  const room = socket.handshake.query.room || 'lobby';
  socket.join(room);
  io.to(room).emit('system', { message: `👋 ${socket.id} joined ${room}` });

  socket.on('chat:message', (payload) => {
    // Validate minimal payload
    if (typeof payload?.text !== 'string') return;
    // Broadcast to room only to reduce outgoing fan-out
    io.to(room).emit('chat:message', { id: socket.id, text: payload.text, ts: Date.now() });
  });

  socket.on('disconnect', (reason) => {
    connections--;
    io.to(room).emit('system', { message: `👋 ${socket.id} left (${reason})` });
    logger.info({ id: socket.id, reason }, 'client disconnected');
  });
});

server.listen(PORT, () => {
  logger.info(`Server running on http://localhost:${PORT}`);
});
