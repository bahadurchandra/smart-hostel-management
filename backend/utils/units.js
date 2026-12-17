const KEYS = { g: ['g', 'gm', 'gram', 'grams'], kg: ['kg', 'kgs', 'kilogram', 'kilograms'], ml: ['ml'], l: ['l', 'lt', 'liter', 'liters', 'litre', 'litres'] };
const FACTOR = { g: 1, kg: 1000, ml: 1, l: 1000, count: 1 };
const FAMILY = { g: 'mass', kg: 'mass', ml: 'volume', l: 'volume', count: 'count' };

export const unitKey = (u) => {
  const s = String(u || '').toLowerCase().trim();
  return Object.keys(KEYS).find(k => KEYS[k].includes(s)) || 'count';
};
export const family = (u) => FAMILY[unitKey(u)];
export const convert = (qty, from, to) => (qty * FACTOR[unitKey(from)]) / FACTOR[unitKey(to)];