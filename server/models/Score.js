import mongoose from 'mongoose';

const scoreSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    gameType: { type: String, enum: ['chess', 'ludo', 'quiz'], required: true },
    points: { type: Number, default: 0 },
    rank: { type: Number, default: 0 },
  },
  { timestamps: true }
);

scoreSchema.index({ gameType: 1, points: -1 });

export default mongoose.model('Score', scoreSchema);
