import 'dotenv/config';
import express from 'express';
import { connectDB } from './config/database.js';
import authRoutes from './routes/authRoutes.js';
import roomRoutes from './routes/roomRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import userRoutes from './routes/userRoutes.js';
import { createServer } from 'http';
import { initializeSocket } from './socket/socket.js';
import { connectRedis } from './config/redis.js';
import { errorHandler } from './Middleware/errorMiddleware.js';

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});
app.use(express.json());
app.use('/api/bookings', bookingRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.get('/', (req, res) => {
  res.send('Booking of rooms api is running');
});

app.use(errorHandler);

async function startServer() {
  await connectDB();

  await connectRedis();

  const server = createServer(app);
  initializeSocket(server);

  server.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
}

startServer();
