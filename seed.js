const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDb = require('./src/config/db');
const Exercise = require('./src/models/Exercise');
const Video = require('./src/models/Video');
const exerciseData = require('./src/data/exercises');
const videoData = require('./src/data/videos');

dotenv.config();

const seed = async () => {
  await connectDb();

  await Exercise.deleteMany({});
  await Video.deleteMany({});

  await Exercise.insertMany(exerciseData);
  await Video.insertMany(videoData);

  console.log('Seeded exercises and videos');
  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});

