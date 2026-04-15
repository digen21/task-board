import http from 'http';
import { Server } from 'socket.io';
import { connectDB, env } from '@configs';
import { initSocket, setIO } from '@services';
import { logger } from '@utils';

import app from './app';

// Connect to MongoDB
connectDB();

const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
  cors: {
    origin: env.CLIENT_URL,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

setIO(io);
initSocket(io);
logger.info('Socket.io initialized and ready');

server.listen(env.PORT, () => {
  logger.info(`🚀 Server running on http://localhost:${env.PORT}`);
});
