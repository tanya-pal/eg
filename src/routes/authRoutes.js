const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { calculateBmi, categorizeBmi } = require('../utils/bmi');

const router = express.Router();

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  age: user.age,
  gender: user.gender,
  heightCm: user.heightCm,
  weightKg: user.weightKg,
  bmi: user.bmi,
  bmiCategory: user.bmiCategory,
  streakDays: user.streakDays,
  minutesPracticed: user.minutesPracticed,
  totalReps: user.totalReps,
  achievements: user.achievements,
});

router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, age, gender, heightCm, weightKg } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: 'Account already exists' });

    const bmi = calculateBmi(heightCm, weightKg);
    const bmiCategory = categorizeBmi(bmi);
    const hash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hash,
      age,
      gender,
      heightCm,
      weightKg,
      bmi,
      bmiCategory,
      achievements: [
        { title: 'First Week Complete', date: new Date(), tag: 'new' },
        { title: '100 Reps Milestone', date: new Date(), tag: 'new' },
      ],
    });

    res.status(201).json({ user: sanitizeUser(user) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Signup failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) return res.status(401).json({ message: 'Invalid credentials' });

    res.json({ user: sanitizeUser(user) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Login failed' });
  }
});

module.exports = router;

