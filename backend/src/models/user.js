import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  email: { type: String, unique: true, required: true, lowercase: true, index: true },
  name: { type: String },
  passwordHash: { type: String, required: true },
  createdAt: { type: Date, default: () => new Date() }
});

export const User = mongoose.model('User', UserSchema);
