import mongoose from 'mongoose';

const MessageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
  text: { type: String, required: true },
  createdAt: { type: Date, default: () => new Date() }
});

const ConversationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sessionId: { type: String, default: 'default', index: true },
  messages: { type: [MessageSchema], default: [] },
  updatedAt: { type: Date, default: () => new Date() }
});

ConversationSchema.methods.appendMessage = function (msg) {
  this.messages.push(msg);
  this.updatedAt = new Date();
  return this.save();
};

export const Conversation = mongoose.model('Conversation', ConversationSchema);
