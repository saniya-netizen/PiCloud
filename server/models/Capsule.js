/**
 * Capsule.js – Mongoose schema for time capsule entries.
 *
 * Fields:
 *   messageText   – user-written text message
 *   mediaUrls     – array of uploaded media file paths (images, audio, video)
 *   mediaUrl      – (legacy) single media path – kept for backward compat
 *   unlockDate    – date when the capsule can be opened
 *   createdAt     – auto-set creation timestamp
 *   isUnlocked    – whether the capsule has been opened
 *   aiStory       – optional AI-generated emotional story (references uploaded content)
 *   aiVideoUrl    – optional AI-generated memory video (built from actual uploaded images)
 *   reminders     – array of reminder entries
 */

const mongoose = require("mongoose");

const reminderSchema = new mongoose.Schema({
  reminderDate: { type: Date, required: true },
  reminderMsg: { type: String, default: "Your time capsule is waiting ✨" },
  sent: { type: Boolean, default: false },
});

const capsuleSchema = new mongoose.Schema({
  messageText: {
    type: String,
    required: true,
    trim: true,
  },
  mediaUrls: {
    type: [String],
    default: [],
  },
  mediaUrl: {
    type: String,
    default: null,
  },
  unlockDate: {
    type: Date,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  isUnlocked: {
    type: Boolean,
    default: false,
  },
  aiStory: {
    type: String,
    default: null,
  },
  aiVideoUrl: {
    type: String,
    default: null,
  },
  reminders: {
    type: [reminderSchema],
    default: [],
  },
});

module.exports = mongoose.model("Capsule", capsuleSchema);
