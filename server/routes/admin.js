import { Router } from 'express';
import {
  getDashboard, getUsers, banUser, getReports, reviewReport, getActiveRooms, getTournaments,
} from '../controllers/adminController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { adminMiddleware } from '../middleware/adminMiddleware.js';

const router = Router();

router.use(authMiddleware, adminMiddleware);

router.get('/dashboard', getDashboard);
router.get('/users', getUsers);
router.delete('/users/:id', banUser);
router.get('/reports', getReports);
router.put('/reports/:id', reviewReport);
router.get('/rooms', getActiveRooms);
router.get('/tournaments', getTournaments);

export default router;
