import User from '../models/User.js';
import Game from '../models/Game.js';
import Report from '../models/Report.js';
import Tournament from '../models/Tournament.js';
import { getAllRooms } from '../socket/roomManager.js';

export async function getDashboard(req, res, next) {
  try {
    const totalUsers = await User.countDocuments();
    const totalGames = await Game.countDocuments();
    const pendingReports = await Report.countDocuments({ status: 'pending' });
    const activeRooms = getAllRooms().filter((r) => r.status === 'active').length;
    const recentUsers = await User.find().sort({ createdAt: -1 }).limit(5).select('username email createdAt');
    res.json({ totalUsers, totalGames, pendingReports, activeRooms, recentUsers });
  } catch (err) {
    next(err);
  }
}

export async function getUsers(req, res, next) {
  try {
    const users = await User.find().select('-password -refreshToken').sort({ createdAt: -1 }).limit(50);
    res.json(users);
  } catch (err) {
    next(err);
  }
}

export async function banUser(req, res, next) {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User removed' });
  } catch (err) {
    next(err);
  }
}

export async function getReports(req, res, next) {
  try {
    const reports = await Report.find().populate('reporterId reportedId', 'username').sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) {
    next(err);
  }
}

export async function reviewReport(req, res, next) {
  try {
    const report = await Report.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json(report);
  } catch (err) {
    next(err);
  }
}

export async function getActiveRooms(req, res) {
  res.json(getAllRooms().map((r) => ({ code: r.code, type: r.type, status: r.status, players: r.players.length })));
}

export async function getTournaments(req, res, next) {
  try {
    const tournaments = await Tournament.find().populate('hostId', 'username').sort({ createdAt: -1 });
    res.json(tournaments);
  } catch (err) {
    next(err);
  }
}
