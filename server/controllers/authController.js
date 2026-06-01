import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { signToken, signRefreshToken, verifyRefreshToken, generateToken } from '../utils/jwtHelper.js';
import { sendVerificationEmail, sendPasswordResetEmail } from '../utils/emailService.js';

function sanitizeUser(user) {
  return {
    id: user._id,
    username: user.username,
    email: user.email,
    avatar: user.avatar,
    bio: user.bio,
    role: user.role,
    emailVerified: user.emailVerified,
    stats: user.stats,
    coins: user.coins,
    elo: user.elo,
    achievements: user.achievements,
    dailyChallenge: user.dailyChallenge,
    seasonStats: user.seasonStats,
    settings: user.settings,
    friends: user.friends,
  };
}

export async function register(req, res, next) {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) return res.status(409).json({ message: 'User already exists' });

    const verifyToken = generateToken();
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ username, email, password: hashed, verifyToken });
    await sendVerificationEmail(email, verifyToken);

    const token = signToken({ id: user._id, username: user.username });
    const refreshToken = signRefreshToken({ id: user._id });
    user.refreshToken = refreshToken;
    await user.save();

    res.status(201).json({ token, refreshToken, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    user.isOnline = true;
    user.lastSeen = new Date();
    const token = signToken({ id: user._id, username: user.username });
    const refreshToken = signRefreshToken({ id: user._id });
    user.refreshToken = refreshToken;
    await user.save();

    res.json({ token, refreshToken, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ message: 'Refresh token required' });

    const payload = verifyRefreshToken(refreshToken);
    const user = await User.findById(payload.id);
    if (!user || user.refreshToken !== refreshToken) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    const token = signToken({ id: user._id, username: user.username });
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function verifyEmail(req, res, next) {
  try {
    const { token } = req.query;
    const user = await User.findOne({ verifyToken: token });
    if (!user) return res.status(400).json({ message: 'Invalid token' });

    user.emailVerified = true;
    user.verifyToken = null;
    await user.save();
    res.json({ message: 'Email verified successfully' });
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.json({ message: 'If email exists, reset link sent' });

    const resetToken = generateToken();
    user.resetToken = resetToken;
    user.resetExpires = new Date(Date.now() + 3600000);
    await user.save();
    await sendPasswordResetEmail(email, resetToken);
    res.json({ message: 'If email exists, reset link sent' });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.body;
    const user = await User.findOne({ resetToken: token, resetExpires: { $gt: new Date() } });
    if (!user) return res.status(400).json({ message: 'Invalid or expired token' });

    user.password = await bcrypt.hash(password, 10);
    user.resetToken = null;
    user.resetExpires = null;
    await user.save();
    res.json({ message: 'Password reset successful' });
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res, next) {
  try {
    await User.findByIdAndUpdate(req.user.id, { isOnline: false, refreshToken: null, lastSeen: new Date() });
    res.json({ message: 'Logged out' });
  } catch (err) {
    next(err);
  }
}
