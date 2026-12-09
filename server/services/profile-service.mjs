import { HttpError } from '../lib/http.mjs';
import { isValidNickname, isValidProfileImage } from '../lib/validation.mjs';
import { findUserIdByName, saveProfile } from '../repositories/user-repository.mjs';
import { toPublicUser } from './auth-service.mjs';

const NICKNAME_TAKEN = 'This nickname is already taken. Choose another one.';

export function updateProfile(user, { name, bio = '', avatar = '', cover = '' }) {
  const normalizedName = String(name || '').trim();
  const normalizedBio = String(bio || '').trim();

  if (!isValidNickname(normalizedName)) throw new HttpError(400, 'Nickname must be between 2 and 24 characters.');
  if (normalizedBio.length > 180) throw new HttpError(400, 'Biography must be 180 characters or fewer.');
  if (!isValidProfileImage(avatar) || !isValidProfileImage(cover)) {
    throw new HttpError(400, 'Choose a JPEG, PNG or WebP image.');
  }

  const ownerId = findUserIdByName(normalizedName);
  if (ownerId && ownerId !== user.id) throw new HttpError(409, NICKNAME_TAKEN);

  try {
    saveProfile(user.id, { name: normalizedName, bio: normalizedBio, avatar, cover });
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, NICKNAME_TAKEN);
    throw error;
  }
  return toPublicUser({ ...user, name: normalizedName, bio: normalizedBio, avatar, cover });
}
