const { Schema, model } = require('mongoose');

const userSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    age: { type: Number, required: true },
    gender: { type: String, enum: ['female', 'male', 'non-binary', 'prefer-not'], required: true },
    heightCm: { type: Number, required: true },
    weightKg: { type: Number, required: true },
    bmi: { type: Number, required: true },
    bmiCategory: { type: String, required: true },
    streakDays: { type: Number, default: 0 },
    minutesPracticed: { type: Number, default: 0 },
    totalReps: { type: Number, default: 0 },
    achievements: [
      {
        title: String,
        date: Date,
        tag: String,
      },
    ],
  },
  { timestamps: true },
);

module.exports = model('User', userSchema);

