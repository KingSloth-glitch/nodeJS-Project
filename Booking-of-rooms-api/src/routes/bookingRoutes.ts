import express from 'express';
import mongoose from 'mongoose';
import Booking from '../models/booking.js';
import Room from '../models/room.js';
import {
  authenticateToken,
  AuthRequest,
} from '../Middleware/authMiddleware.js';

const router = express.Router();

router.post('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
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

export default router;
