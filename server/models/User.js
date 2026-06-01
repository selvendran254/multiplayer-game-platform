import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    avatar: { type: String, default: '' },
    bio: { type: String, default: '', maxlength: 200 },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    emailVerified: { type: Boolean, default: false },
    verifyToken: { type: String, default: null },
    resetToken: { type: String, default: null },
    resetExpires: { type: Date, default: null },
    refreshToken: { type: String, default: null },
    friends: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    blockedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    coins: { type: Number, default: 100 },
    stats: {
      gamesPlayed: { type: Number, default: 0 },
      wins: { type: Number, default: 0 },
      losses: { type: Number, default: 0 },
      totalScore: { type: Number, default: 0 },
      winStreak: { type: Number, default: 0 },
      bestStreak: { type: Number, default: 0 },
    },
    elo: {
      chess: { type: Number, default: 1200 },
      ludo: { type: Number, default: 1000 },
      quiz: { type: Number, default: 1000 },
    },
    achievements: [{ id: String, unlockedAt: Date }],
    dailyChallenge: {
      date: String,
      wins: { type: Number, default: 0 },
      completed: { type: Boolean, default: false },
    },
    seasonStats: {
      season: { type: String, default: '2026-S1' },
      points: { type: Number, default: 0 },
      rank: { type: Number, default: 0 },
    },
    settings: {
      theme: { type: String, enum: ['dark', 'light'], default: 'dark' },
      language: { type: String, enum: ['en', 'ta'], default: 'en' },
      sounds: { type: Boolean, default: true },
      soundVolume: { type: Number, default: 80, min: 0, max: 100 },
      notifications: { type: Boolean, default: true },
      notifyFriendInvite: { type: Boolean, default: true },
      notifyYourTurn: { type: Boolean, default: true },
      notifyTournament: { type: Boolean, default: true },
      notifyGameResult: { type: Boolean, default: true },
      defaultPrivate: { type: Boolean, default: false },
      defaultVsAI: { type: Boolean, default: false },
      defaultQuizCategory: { type: String, default: '' },
      defaultQuizDifficulty: { type: String, default: '' },
      showOnlineStatus: { type: Boolean, default: true },
      allowFriendRequests: { type: Boolean, default: true },
      roomTheme: { type: String, default: 'default' },
      ownedItems: [{ type: String }],
      xpBoostUntil: { type: Date, default: null },
    },
    isOnline: { type: Boolean, default: false },
    lastSeen: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
