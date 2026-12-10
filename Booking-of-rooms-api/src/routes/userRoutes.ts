import express from 'express';
import User from '../models/users.js';
import {
  authenticateToken,
  authorizeAdmin,
  AuthRequest,
} from '../Middleware/authMiddleware.js';
import Booking from '../models/booking.js';
import redisClient from '../config/redis.js';

const router = express.Router();

router.get(
  '/',
  authenticateToken,
  authorizeAdmin,
  async (req: AuthRequest, res) => {
    try {
      const users = await User.find().select('-password');

      return res.status(200).json({
        message: 'Användare hämtade',
        users,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        message: 'Fel vid hämtning av användare',
      });
    }
  }
);

router.delete(
  '/:id',
  authenticateToken,
  authorizeAdmin,
  async (req: AuthRequest, res) => {
    try {
      const id = req.params.id;

      if (typeof id !== 'string' || !/^[0-9a-fA-F]{24}$/.test(id)) {
        return res.status(400).json({
          message: 'Ogiltigt användar-ID',
        });
      }

      if (id === req.user!.userId) {
        return res.status(403).json({
          message: 'Du kan inte ta bort ditt eget administratörskonto',
        });
      }

      const user = await User.findById(id);

      if (!user) {
        return res.status(404).json({
          message: 'Användare hittades inte',
        });
      }

      await Booking.deleteMany({ userId: id });

      await User.findByIdAndDelete(id);

      await redisClient.del(['bookings:admin', `bookings:user:${id}`]);

      return res.status(200).json({
        message: 'Användarkontot har tagits bort',
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        message: 'Fel vid borttagning av användare',
      });
    }
  }
);

export default router;
