import { getInitials } from '../utils/helpers.js';

export default function PlayerCard({ player, isHost, isReady, highlight }) {
  return (
    <div className="flex items-center gap-1" style={{
      padding: '0.85rem 1rem',
      borderRadius: 'var(--radius-sm)',
      background: highlight ? 'rgba(99,102,241,0.12)' : 'var(--surface-hover)',
      border: `1px solid ${highlight ? 'rgba(99,102,241,0.35)' : 'var(--border)'}`,
      transition: 'all 0.2s',
    }}>
      <div className="avatar avatar-sm">{player.avatar || getInitials(player.username)}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
          {player.username}
          {isHost && <span className="badge badge-warning" style={{ marginLeft: '0.5rem', fontSize: '0.65rem' }}>HOST</span>}
        </div>
        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          {player.color && <span>{player.color} · </span>}
          {player.symbol && <span>{player.symbol} · </span>}
          Score: {player.score ?? 0}
        </div>
      </div>
      {isReady !== undefined && (
        <span className={`badge ${isReady ? 'badge-success' : 'badge-offline'}`}>
          {isReady ? '✓ Ready' : 'Waiting'}
        </span>
      )}
    </div>
  );
}
