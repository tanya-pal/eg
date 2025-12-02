const categorizeBmi = (bmi) => {
  if (bmi < 18.5) return 'underweight';
  if (bmi < 25) return 'healthy';
  if (bmi < 30) return 'overweight';
  return 'obese';
};

const calculateBmi = (heightCm, weightKg) => {
  const meters = heightCm / 100;
  if (!meters) return 0;
  return Number((weightKg / (meters * meters)).toFixed(1));
};

module.exports = { categorizeBmi, calculateBmi };

