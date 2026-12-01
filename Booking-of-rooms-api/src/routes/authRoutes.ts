import express from 'express';
import bcrypt from 'bcrypt';
import User from '../models/users.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        message: 'Username and password are required',
      });
      return;
    }

    const existingUser = await User.findOne({ username });

    if (existingUser) {
      return res.status(409).json({
        message: 'Username finns redan',
      });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      username,
      password: hashedPassword,
    });

    await newUser.save();

    res.status(201).json({
      message: 'Användare skapad',
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Något gick fel',
    });
  }
});

export default router;
