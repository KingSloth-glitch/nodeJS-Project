import express from 'express';
import bcrypt from 'bcrypt';
import User from '../models/users.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({
        message: 'Ogiltig förfrågan',
      });
    }
    const { username, password } = req.body;

    if (
      typeof username !== 'string' ||
      typeof password !== 'string' ||
      !username.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: 'Användarnamn och lösenord måste anges',
      });
    }

    const normalizedUsername = username.trim();

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Lösenordet måste innehålla minst 6 tecken',
      });
    }

    const existingUser = await User.findOne({ username: normalizedUsername });

    if (existingUser) {
      return res.status(409).json({
        message: 'Username finns redan',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      username: normalizedUsername,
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

router.post('/login', async (req, res) => {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({
        message: 'Ogiltig förfrågan',
      });
    }
    const { username, password } = req.body;

    if (
      typeof username !== 'string' ||
      typeof password !== 'string' ||
      !username.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: 'Användarnamn och lösenord måste anges',
      });
    }

    const normalizedUsername = username.trim();

    const user = await User.findOne({ username: normalizedUsername });

    if (!user) {
      return res.status(404).json({
        message: 'Användare hittades inte',
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      return res.status(401).json({
        message: 'Ogiltigt lösenord',
      });
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      return res.status(500).json({
        message: 'JWT hemlighet är inte definierad',
      });
    }

    const token = jwt.sign(
      {
        userId: user._id.toString(),
        role: user.role,
      },
      secret,
      { expiresIn: '1h' }
    );

    res.status(200).json({
      message: 'Inloggning lyckad',
      token,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Något gick fel',
    });
  }
});

export default router;
