import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import { User } from './models/user.js';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null;
  }
}

export async function hashPassword(plain) {
  const saltRounds = 10;
  return bcrypt.hash(plain, saltRounds);
}

export async function comparePassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}

export async function getUserFromToken(token) {
  if (!token) return null;
  const data = verifyToken(token);
  if (!data || !data.userId) return null;
  const user = await User.findById(data.userId).select('-passwordHash').lean();
  if (!user) return null;
  return { id: String(user._id), email: user.email, name: user.name };
}
