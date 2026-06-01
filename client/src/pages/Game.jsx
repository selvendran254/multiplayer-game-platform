import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import ChessBoard from '../components/GameBoard/ChessBoard.jsx';
import LudoBoard from '../components/GameBoard/LudoBoard.jsx';
import QuizBoard from '../components/GameBoard/QuizBoard.jsx';
import TicTacToeBoard from '../components/GameBoard/TicTacToeBoard.jsx';
import Connect4Board from '../components/GameBoard/Connect4Board.jsx';
import SnakesBoard from '../components/GameBoard/SnakesBoard.jsx';
import UnoBoard from '../components/GameBoard/UnoBoard.jsx';
import PokerBoard from '../components/GameBoard/PokerBoard.jsx';
import ChatBox from '../components/ChatBox.jsx';
import VoiceChat from '../components/VoiceChat.jsx';
import Timer from '../components/Timer.jsx';
import GameOverModal from '../components/Modal/GameOverModal.jsx';
import ReportModal from '../components/Modal/ReportModal.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useSocket } from '../hooks/useSocket.js';
import { useSound } from '../context/SoundContext.jsx';
import { useNotification } from '../context/NotificationContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function Game() {
  const { code } = useParams();
  const { user } = useAuth();
  const { emit, on } = useSocket();
  const { play } = useSound();
  const { notify } = useNotification();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [gameOver, setGameOver] = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [reportUser, setReportUser] = useState(null);
  const [isSpectator, setIsSpectator] = useState(false);

  useEffect(() => {
    emit('room:get', { code }).then((res) => {
      if (res.room.status === 'waiting') navigate(`/room/${code}`);
      else {
        setRoom(res.room);
        setIsSpectator(!res.room.players.some((p) => p.userId === user?.id));
      }
    }).catch(() => navigate('/lobby'));

    const u1 = on('game:update', ({ state }) => {
      setRoom((prev) => prev ? { ...prev, state } : prev);
      setAnswered(false);
      play('move');
    });
    const u2 = on('game:over', (data) => { setGameOver(data); play(data.winnerId === user?.id ? 'win' : 'lose'); });
    const u3 = on('achievements:unlocked', ({ userId, achievements: a }) => {
      if (userId === user?.id) setAchievements(a || []);
    });
    return () => { u1?.(); u2?.(); u3?.(); };
  }, [code, emit, on, navigate, user?.id, play]);

  const me = room?.players?.find((p) => p.userId === user?.id);
  const move = useCallback((payload) => {
    if (isSpectator) return;
    emit('game:move', { code, payload }).catch(console.error);
  }, [code, emit, isSpectator]);

  useEffect(() => {
    if (!room?.state || isSpectator) return;
    const myTurn = (
      (room.type === 'chess' && room.state.turn === me?.color) ||
      (room.type === 'tictactoe' && room.state.turn === me?.symbol) ||
      (room.type === 'connect4' && room.state.turn === me?.color)
    );
    if (myTurn) notify(t('yourTurn'), room.type);
  }, [room?.state?.turn, room?.type, me, isSpectator, notify, t]);

  if (!room || !user) return (<><Navbar /><div className="container text-center" style={{ paddingTop: '3rem' }}>{t('waiting')}</div></>);

  const quizQ = room.state?.questions?.[room.state.currentRound];
  const snakesTurn = room.players[room.state?.turn % room.players.length]?.userId === user.id;

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="flex justify-between items-center mb-2">
          <h1>{room.type} {isSpectator && `(👁 ${t('spectate')})`}</h1>
          <div className="flex gap-1">
            <button className="btn-secondary" onClick={() => setReportUser(room.players.find((p) => p.userId !== user.id)?.userId)}>{t('report')}</button>
            {!isSpectator && <button className="btn-danger" onClick={() => emit('game:forfeit', { code })}>{t('forfeit')}</button>}
          </div>
        </div>

        <div className="grid-2">
          <div>
            {room.type === 'chess' && (
              <>
                <p className="text-center mb-2">Turn: {room.state?.turn} · You: {me?.color}</p>
                <ChessBoard board={room.state?.board} selected={selected} onSquareClick={(sq, piece) => {
                  if (isSpectator || room.state.turn !== me?.color) return;
                  if (selected) { if (selected !== sq) move({ from: selected, to: sq }); setSelected(null); }
                  else if (piece) setSelected(sq);
                }} flipped={me?.color === 'black'} />
                {!isSpectator && room.state?.casualMode && (
                  <button className="btn-secondary mt-2" onClick={() => move({ undo: true })}>↩ Undo</button>
                )}
              </>
            )}
            {room.type === 'ludo' && <LudoBoard state={room.state} myColor={me?.color} onRoll={() => move({ action: 'roll' })} onMoveToken={(i) => move({ action: 'move', tokenIndex: i })} />}
            {room.type === 'quiz' && (
              <>
                <Timer seconds={15} onExpire={() => !answered && move({ optionIndex: -1 })} />
                <QuizBoard question={quizQ} round={room.state?.currentRound ?? 0} totalRounds={room.state?.questions?.length ?? 5} scores={room.state?.scores?.[user.id]} onAnswer={(i) => { setAnswered(true); move({ optionIndex: i }); }} answered={answered || isSpectator} />
              </>
            )}
            {room.type === 'tictactoe' && <TicTacToeBoard board={room.state?.board} mySymbol={me?.symbol} turn={room.state?.turn} disabled={isSpectator} onCellClick={(i) => move({ index: i })} />}
            {room.type === 'connect4' && <Connect4Board board={room.state?.board} myColor={me?.color} turn={room.state?.turn} disabled={isSpectator} onDrop={(col) => move({ col })} />}
            {room.type === 'snakes' && <SnakesBoard state={room.state} myUserId={user.id} isMyTurn={snakesTurn && !isSpectator} onRoll={() => move({ action: 'roll' })} />}
            {room.type === 'uno' && <UnoBoard state={room.state} myUserId={user.id} isMyTurn={!isSpectator && room.players[room.state?.turn % room.players.length]?.userId === user.id} onPlay={(i) => move({ action: 'play', cardIndex: i })} onDraw={() => move({ action: 'draw' })} />}
            {room.type === 'poker' && <PokerBoard state={room.state} myUserId={user.id} isMyTurn={!isSpectator && room.players[room.state?.turn % room.players.length]?.userId === user.id} onAction={(a) => move({ action: a, amount: 10 })} />}
          </div>
          <div>
            <ChatBox roomCode={code} players={room.players} />
            <VoiceChat roomCode={code} />
          </div>
        </div>
      </div>

      {gameOver && <GameOverModal winner={gameOver.winner} duration={gameOver.duration} roomCode={code} achievements={achievements} onClose={() => setGameOver(null)} />}
      {reportUser && <ReportModal reportedId={reportUser} roomCode={code} onClose={() => setReportUser(null)} />}
    </>
  );
}
