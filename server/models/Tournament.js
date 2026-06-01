import mongoose from 'mongoose';

const tournamentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    gameType: { type: String, required: true },
    hostId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    maxPlayers: { type: Number, default: 8 },
    players: [{ userId: mongoose.Schema.Types.ObjectId, username: String }],
    bracket: [{ type: mongoose.Schema.Types.Mixed }],
    status: { type: String, enum: ['open', 'active', 'finished'], default: 'open' },
    winnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Tournament', tournamentSchema);
