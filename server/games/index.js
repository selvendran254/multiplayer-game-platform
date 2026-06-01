import { initChessGame } from '../games/chess/chessEngine.js';
import { initLudoGame } from '../games/ludo/ludoEngine.js';
import { initQuizGame } from '../games/quiz/quizEngine.js';
import { initTicTacToe } from '../games/tictactoe/tictactoeEngine.js';
import { initConnect4 } from '../games/connect4/connect4Engine.js';
import { initSnakesPlayers } from '../games/snakes/snakesEngine.js';
import { initUno } from '../games/uno/unoEngine.js';
import { initPoker } from '../games/poker/pokerEngine.js';

export const MAX_PLAYERS = {
  chess: 2, ludo: 4, quiz: 4, tictactoe: 2, connect4: 2, snakes: 4, uno: 4, poker: 4,
};

export const GAME_LIST = [
  { id: 'chess', name: 'Chess', emoji: '♟️', players: '2' },
  { id: 'ludo', name: 'Ludo', emoji: '🎲', players: '2-4' },
  { id: 'quiz', name: 'Quiz', emoji: '🧠', players: '2-4' },
  { id: 'tictactoe', name: 'Tic-Tac-Toe', emoji: '❌', players: '2' },
  { id: 'connect4', name: 'Connect 4', emoji: '🔴', players: '2' },
  { id: 'snakes', name: 'Snake & Ladder', emoji: '🐍', players: '2-4' },
  { id: 'uno', name: 'UNO', emoji: '🃏', players: '2-4' },
  { id: 'poker', name: 'Poker', emoji: '♠️', players: '2-4' },
];

export function createGameState(type, players, options = {}) {
  const ids = players.map((p) => String(p.userId));

  switch (type) {
    case 'chess':
      return initChessGame({ casualMode: options.casualMode });
    case 'ludo': {
      const colors = ['red', 'green', 'yellow', 'blue'].slice(0, players.length);
      return initLudoGame(colors);
    }
    case 'quiz':
      return initQuizGame(ids, options.category, options.difficulty);
    case 'tictactoe':
      return initTicTacToe();
    case 'connect4':
      return initConnect4();
    case 'snakes':
      return initSnakesPlayers(ids);
    case 'uno':
      return initUno(ids);
    case 'poker':
      return initPoker(ids);
    default:
      return {};
  }
}

export function assignPlayerMeta(type, players) {
  if (type === 'chess') {
    players[0].color = 'white';
    players[1].color = 'black';
  } else if (type === 'ludo') {
    const colors = ['red', 'green', 'yellow', 'blue'].slice(0, players.length);
    players.forEach((p, i) => { p.color = colors[i]; });
  } else if (type === 'connect4') {
    players[0].color = 'red';
    players[1].color = 'yellow';
  } else if (type === 'tictactoe') {
    players[0].symbol = 'X';
    players[1].symbol = 'O';
  } else if (type === 'snakes') {
    players.forEach((p, i) => { p.color = ['red', 'blue', 'green', 'yellow'][i]; });
  }
  return players;
}
