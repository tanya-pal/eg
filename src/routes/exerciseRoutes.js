const express = require('express');
const Exercise = require('../models/Exercise');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { bmiCategory, gender } = req.query;
    const query = {};
    if (bmiCategory) query.bmiCategories = bmiCategory;
    if (gender) query.genderTargets = { $in: [gender, 'all'] };

    const exercises = await Exercise.find(query).sort({ level: 1 });
    res.json({ exercises });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not fetch exercises' });
  }
});

router.get('/library', async (_req, res) => {
  try {
    const exercises = await Exercise.find().sort({ level: 1 });
    res.json({ exercises });
  } catch (error) {
    res.status(500).json({ message: 'Could not load library' });
  }
});

module.exports = router;

