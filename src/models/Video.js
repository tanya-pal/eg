const { Schema, model } = require('mongoose');

const videoSchema = new Schema(
  {
    title: { type: String, required: true },
    youtubeId: { type: String, required: true },
    duration: { type: Number, default: 10 },
    level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    goals: [String],
    bmiCategories: [String],
    thumbnail: String,
  },
  { timestamps: true },
);

module.exports = model('Video', videoSchema);

