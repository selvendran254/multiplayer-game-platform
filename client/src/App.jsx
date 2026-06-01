import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Lobby from './pages/Lobby.jsx';
import Room from './pages/Room.jsx';
import Game from './pages/Game.jsx';
import Leaderboard from './pages/Leaderboard.jsx';
import Profile from './pages/Profile.jsx';
import Friends from './pages/Friends.jsx';
import GameHistory from './pages/GameHistory.jsx';
import Settings from './pages/Settings.jsx';
import Tournament from './pages/Tournament.jsx';
import Admin from './pages/Admin.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import VerifyEmail from './pages/VerifyEmail.jsx';
import JoinRoom from './pages/JoinRoom.jsx';
import GameReplay from './pages/GameReplay.jsx';
import Shop from './pages/Shop.jsx';
import Explore from './pages/Explore.jsx';
import FriendInviteListener from './components/FriendInviteListener.jsx';

export default function App() {
  return (
    <>
      <FriendInviteListener />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/lobby" element={<Lobby />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/join/:code" element={<JoinRoom />} />
        <Route path="/room/:code" element={<Room />} />
        <Route path="/game/:code" element={<Game />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/friends" element={<Friends />} />
        <Route path="/history" element={<GameHistory />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/tournament" element={<Tournament />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/replay/:id" element={<GameReplay />} />
      </Routes>
    </>
  );
}
