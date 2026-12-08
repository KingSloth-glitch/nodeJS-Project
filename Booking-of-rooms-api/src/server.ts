import 'dotenv/config';
import express from 'express';
import { connectDB } from './config/database.js';
import authRoutes from './routes/authRoutes.js';
import roomRoutes from './routes/roomRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.json());
app.use('/api/bookings', bookingRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/auth', authRoutes);

app.get('/', (req, res) => {
  res.send('Booking of rooms api is running');
});

async function startServer() {
  await connectDB();

  app.listen(port, () => {
    console.log(`server is running on port ${port}`);
  });
}

startServer();
