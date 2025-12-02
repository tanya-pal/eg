const express = require('express');
const Video = require('../models/Video');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { bmiCategory, goal } = req.query;
    const query = {};
    if (bmiCategory) query.bmiCategories = bmiCategory;
    if (goal) query.goals = goal;

    const videos = await Video.find(query).sort({ createdAt: -1 }).limit(9);
    res.json({ videos });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not load videos' });
  }
});

module.exports = router;

