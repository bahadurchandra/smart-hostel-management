const DEFAULT = { breakfast: '07:00', lunch: '10:00', dinner: '17:00' };

export const cutoffOf = (meal) => new Date(`${meal.date}T${meal.cutoff || DEFAULT[meal.type]}:00+05:30`);