const express = require('express');
const User = require('../models/User');
const Exercise = require('../models/Exercise');
const Video = require('../models/Video');

const router = express.Router();

router.get('/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const [exercises, videos] = await Promise.all([
      Exercise.find({
        bmiCategories: user.bmiCategory,
        genderTargets: { $in: [user.gender, 'all'] },
      }).limit(3),
      Video.find({ bmiCategories: user.bmiCategory }).limit(3),
    ]);

    res.json({
      user: {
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
      },
      recommendations: {
        exercises,
        videos,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not build dashboard' });
  }
});

module.exports = router;

