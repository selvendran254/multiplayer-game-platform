export const GAME_INFO = {
  chess: { name: 'Chess', emoji: '♟️', players: '2 players', desc: 'Classic strategy with ELO rating' },
  ludo: { name: 'Ludo', emoji: '🎲', players: '2-4 players', desc: 'Roll dice, capture tokens, race home' },
  quiz: { name: 'Quiz', emoji: '🧠', players: '2-4 players', desc: 'Category & difficulty trivia' },
  tictactoe: { name: 'Tic-Tac-Toe', emoji: '❌', players: '2 players', desc: 'Quick X and O battle' },
  connect4: { name: 'Connect 4', emoji: '🔴', players: '2 players', desc: 'Drop discs, connect four' },
  snakes: { name: 'Snake & Ladder', emoji: '🐍', players: '2-4 players', desc: 'Climb ladders, avoid snakes' },
  uno: { name: 'UNO', emoji: '🃏', players: '2-4 players', desc: 'Match colors and numbers' },
  poker: { name: 'Poker', emoji: '♠️', players: '2-4 players', desc: 'Texas Hold\'em simplified' },
};

export function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function getInitials(name) {
  return (name || '?').split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

export function copyToClipboard(text) {
  return navigator.clipboard.writeText(text);
}

export function requestNotificationPermission() {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }
}

export function showNotification(title, body) {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, { body, icon: '/icon-192.png' });
  }
}

export const AVATAR_PRESETS = ['😀', '😎', '🤖', '👾', '🦊', '🐯', '🦁', '🐼', '🎮', '🏆'];
