import express from 'express';
import mongoose from 'mongoose';
import Booking from '../models/booking.js';
import Room from '../models/room.js';
import {
  authenticateToken,
  AuthRequest,
} from '../Middleware/authMiddleware.js';
import { getIO } from '../socket/socket.js';
import redisClient from '../config/redis.js';

const router = express.Router();

async function clearBookingCache(userId: string) {
  await redisClient.del(['bookings:admin', `bookings:user:${userId}`]);
}

router.post('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({
        message: 'Ogiltig förfrågan',
      });
    }
    const { roomId, startTime, endTime } = req.body;

    if (!roomId || !startTime || !endTime) {
      return res.status(400).json({
        message: 'Alla fält måste fyllas i',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(roomId)) {
      return res.status(400).json({
        message: 'Ogiltigt rum-ID',
      });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return res.status(400).json({
        message: 'Ogiltigt datumformat',
      });
    }

    if (end <= start) {
      return res.status(400).json({
        message: 'Sluttiden måste vara efter starttiden',
      });
    }

    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({
        message: 'Rum hittades inte',
      });
    }

    const existingBookings = await Booking.findOne({
      roomId,
      startTime: { $lt: end },
      endTime: { $gt: start },
    });

    if (existingBookings) {
      return res.status(409).json({
        message: 'Rummet är redan bokat under denna tid',
      });
    }

    const newBooking = new Booking({
      roomId,
      userId: req.user!.userId,
      startTime: start,
      endTime: end,
    });

    await newBooking.save();

    await clearBookingCache(req.user!.userId);

    getIO().emit('bookingCreated', {
      message: 'Ny bokning skapad',
      booking: newBooking,
    });

    return res.status(201).json({
      message: 'Bokning skapad',
      booking: newBooking,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: 'Fel vid skapande av bokning',
    });
  }
});

router.get('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const cacheKey =
      req.user!.role === 'admin'
        ? 'bookings:admin'
        : `bookings:user:${req.user!.userId}`;

    const cachedBookings = await redisClient.get(cacheKey);

    if (cachedBookings) {
      return res.status(200).json({
        message: 'Bokningar hämtade från cache',
        bookings: JSON.parse(cachedBookings),
      });
    }

    const filter =
      req.user!.role === 'admin' ? {} : { userId: req.user!.userId };

    const bookings = await Booking.find(filter)
      .populate('roomId', 'name capacity type')
      .populate('userId', 'username');

    await redisClient.set(cacheKey, JSON.stringify(bookings), { EX: 60 });

    return res.status(200).json({
      message: 'Bokningar hämtade från databasen',
      bookings,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: 'Fel vid hämtning av bokningar',
    });
  }
});

router.put('/:id', authenticateToken, async (req: AuthRequest, res) => {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({
        message: 'Ogiltig förfrågan',
      });
    }
    const bookingId = req.params.id;

    if (typeof bookingId !== 'string') {
      return res.status(400).json({
        message: 'Ogiltigt boknings-ID',
      });
    }
    const { roomId, startTime, endTime } = req.body;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        message: 'Ogiltigt boknings-ID',
      });
    }

    if (!roomId || !startTime || !endTime) {
      return res.status(400).json({
        message: 'Alla fält måste fyllas i',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(roomId)) {
      return res.status(400).json({
        message: 'Ogiltigt rum-ID',
      });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end <= start
    ) {
      return res.status(400).json({
        message: 'Ogiltigt datumformat eller tidsintervall',
      });
    }

    const filter =
      req.user!.role === 'admin'
        ? { _id: bookingId }
        : { _id: bookingId, userId: req.user!.userId };

    const booking = await Booking.findOne(filter);

    if (!booking) {
      return res.status(404).json({
        message: 'Bokning hittades inte',
      });
    }

    const room = await Room.findById(roomId);

    if (!room) {
      return res.status(404).json({
        message: 'Rum hittades inte',
      });
    }

    const existingBookings = await Booking.findOne({
      _id: { $ne: bookingId },
      roomId,
      startTime: { $lt: end },
      endTime: { $gt: start },
    });

    if (existingBookings) {
      return res.status(409).json({
        message: 'Rummet är redan bokat under denna tid',
      });
    }

    booking.roomId = room._id;
    booking.startTime = start;
    booking.endTime = end;

    await booking.save();

    await clearBookingCache(booking.userId.toString());

    getIO().emit('bookingUpdated', {
      message: 'Bokning uppdaterad',
      booking,
    });

    return res.status(200).json({
      message: 'Bokning uppdaterad',
      booking,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: 'Fel vid uppdatering av bokning',
    });
  }
});

router.delete('/:id', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const bookingId = req.params.id;

    if (
      typeof bookingId !== 'string' ||
      !mongoose.Types.ObjectId.isValid(bookingId)
    ) {
      return res.status(400).json({
        message: 'Ogiltigt boknings-ID',
      });
    }

    const filter =
      req.user!.role === 'admin'
        ? { _id: bookingId }
        : { _id: bookingId, userId: req.user!.userId };

    const booking = await Booking.findOneAndDelete(filter);

    if (!booking) {
      return res.status(404).json({
        message: 'Bokning hittades inte',
      });
    }

    getIO().emit('bookingDeleted', {
      message: 'Bokning borttagen',
      bookingId: booking._id,
    });

    await clearBookingCache(booking.userId.toString());

    return res.status(200).json({
      message: 'Bokningen togs bort',
      booking,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: 'Fel vid borttagning av bokning',
    });
  }
});

export default router;
