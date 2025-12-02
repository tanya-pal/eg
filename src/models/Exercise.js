const { Schema, model } = require('mongoose');

const exerciseSchema = new Schema(
  {
    name: { type: String, required: true },
    level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    duration: { type: Number, default: 15 },
    focus: [String],
    description: String,
    genderTargets: [String],
    bmiCategories: [String],
    benefits: [String],
    equipment: String,
  },
  { timestamps: true },
);

module.exports = model('Exercise', exerciseSchema);

