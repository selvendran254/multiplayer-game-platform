import Report from '../models/Report.js';

export async function createReport(req, res, next) {
  try {
    const { reportedId, reason, roomCode } = req.body;
    const report = await Report.create({
      reporterId: req.user.id,
      reportedId,
      reason,
      roomCode,
    });
    res.status(201).json(report);
  } catch (err) {
    next(err);
  }
}
