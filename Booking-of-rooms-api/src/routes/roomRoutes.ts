import express from 'express';
import Room from '../models/room.js';
import {
  authenticateToken,
  authorizeAdmin,
  AuthRequest,
} from '../Middleware/authMiddleware.js';
import redisClient from '../config/redis.js';

const router = express.Router();

router.get('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const cachedRooms = await redisClient.get('rooms');

    if (cachedRooms) {
      return res.status(200).json({
        message: 'Rum hämtade från cache',
        rooms: JSON.parse(cachedRooms),
      });
    }

    const rooms = await Room.find();

    await redisClient.set('rooms', JSON.stringify(rooms), {
      EX: 60,
    });

    return res.status(200).json({
      message: 'Rum hämtade från databasen',
      rooms,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: 'Fel vid hämtning av rum',
    });
  }
});

router.post('/', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({
        message: 'Ogiltig förfrågan',
      });
    }
    const { name, capacity, type } = req.body;

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      capacity === undefined ||
      !type
    ) {
      return res.status(400).json({
        message: 'Alla fält måste fyllas i korrekt',
      });
    }

    if (typeof capacity !== 'number' || capacity <= 0) {
      return res.status(400).json({
        message: 'kapacitet måste vara ett positivt tal',
      });
    }

    if (!['workspace', 'conference'].includes(type)) {
      return res.status(400).json({
        message: 'ogiltig rumstyp',
      });
    }

    const newRoom = new Room({
      name: name.trim(),
      capacity,
      type,
    });

    await newRoom.save();

    await redisClient.del('rooms');

    return res.status(201).json({
      message: 'Rum skapades',
      room: newRoom,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: 'Fel vid skapande av rum',
    });
  }
});

router.put('/:id', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({
        message: 'Ogiltig förfrågan',
      });
    }
    const id = req.params.id;
    const { name, capacity, type } = req.body;

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      capacity === undefined ||
      !type
    ) {
      return res.status(400).json({
        message: 'Alla fält måste fyllas i korrekt',
      });
    }

    if (typeof capacity !== 'number' || capacity <= 0) {
      return res.status(400).json({
        message: 'Kapacitet måste vara ett positivt tal',
      });
    }

    if (!['workspace', 'conference'].includes(type)) {
      return res.status(400).json({
        message: 'Ogiltig rumstyp',
      });
    }

    if (typeof id !== 'string' || !/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        message: 'Ogiltigt rum-ID',
      });
    }

    const updatedRoom = await Room.findByIdAndUpdate(
      id,
      { name: name.trim(), capacity, type },
      { new: true, runValidators: true }
    );

    if (!updatedRoom) {
      return res.status(404).json({
        message: 'Rum hittades inte',
      });
    }

    await redisClient.del('rooms');

    return res.status(200).json({
      message: 'Rum uppdaterades',
      room: updatedRoom,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: 'Fel vid uppdatering av rum',
    });
  }
});

router.delete('/:id', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const id = req.params.id;

    // Kontrollera att ID är giltigt
    if (typeof id !== 'string' || !/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        message: 'Ogiltigt rum-ID',
      });
    }

    // Hitta och ta bort rummet
    const deletedRoom = await Room.findByIdAndDelete(id);

    // Kontrollera att rummet finns
    if (!deletedRoom) {
      return res.status(404).json({
        message: 'Rummet hittades inte',
      });
    }

    await redisClient.del('rooms');

    // Kontrollera att rummet finns
    if (!deletedRoom) {
      return res.status(404).json({
        message: 'Rummet hittades inte',
      });
    }

    return res.status(200).json({
      message: 'Rummet har tagits bort',
      room: deletedRoom,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: 'Fel vid borttagning av rum',
    });
  }
});

export default router;
