import mongoose from 'mongoose';

const GAME_TYPES = [
  'chess', 'ludo', 'quiz', 'tictactoe', 'connect4', 'snakes', 'uno', 'poker',
];

const gameSchema = new mongoose.Schema(
  {
    type: { type: String, enum: GAME_TYPES, required: true },
    roomCode: { type: String, required: true },
    password: { type: String, default: null },
    isPrivate: { type: Boolean, default: false },
    isVsAI: { type: Boolean, default: false },
    tournamentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tournament', default: null },
    players: [
      {
        userId: { type: String, required: true },
        username: String,
        score: { type: Number, default: 0 },
        color: String,
        symbol: String,
        isAI: { type: Boolean, default: false },
      },
    ],
    spectators: [{ type: String }],
    moves: [{ type: mongoose.Schema.Types.Mixed }],
    replay: [{ type: mongoose.Schema.Types.Mixed }],
    state: { type: mongoose.Schema.Types.Mixed, default: {} },
    winner: { type: String, default: null },
    status: { type: String, enum: ['waiting', 'active', 'finished'], default: 'waiting' },
    duration: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export { GAME_TYPES };
export default mongoose.model('Game', gameSchema);
