# Real-Time Chat — Node.js Scalability Demo

This small app demonstrates Node.js's event-driven, non-blocking I/O and how a single-threaded event loop can handle many concurrent connections using Socket.IO.

## Features
- Express + Socket.IO real-time messaging
- Rooms for targeted broadcasts (fan-out control)
- Basic security & performance middleware (helmet, compression)
- `/health` endpoint reporting live connection count
- Artillery load test config for concurrency testing

## Run Locally
```bash
npm install
npm run start
# Open http://localhost:3000 in multiple tabs/windows
# Live connections: curl http://localhost:3000/health
```

## Dev Mode
```bash
npm run dev
```

## Load Test (Artillery)
```bash
npx artillery run loadtest/socketio-chat.yaml
```

## Scale Up
- **Horizontal**: run multiple processes (e.g., PM2) + Redis adapter for Socket.IO rooms across processes.
- **Vertical**: increase Node.js heap and CPU, but prefer horizontal for resilience.
- **Edge**: serve static assets via CDN; sticky sessions or Redis adapter for WS.

## Notes
This is a demo. For production, add rate-limiting, input validation, structured logging, metrics, and Redis adapter (`socket.io-redis`).
