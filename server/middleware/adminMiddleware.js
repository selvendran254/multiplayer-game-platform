import User from '../models/User.js';

export function adminMiddleware(req, res, next) {
  User.findById(req.user.id)
    .then((user) => {
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
      }
      next();
    })
    .catch(next);
}
