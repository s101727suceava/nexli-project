export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const isValidNickname = (name) => name.length >= 2 && name.length <= 24;

// Avatar and cover are sent as data URLs; an empty string removes the image
export const isValidProfileImage = (value) =>
  value === '' ||
  (typeof value === 'string' && value.length <= 2_000_000 && /^data:image\/(jpeg|png|webp);base64,/.test(value));

// Trims strings, drops empty values and duplicates, and limits the list length
export function normalizeStringList(items, max = 80) {
  if (!Array.isArray(items)) return [];
  const values = items
    .filter((item) => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean);
  return [...new Set(values)].slice(0, max);
}
