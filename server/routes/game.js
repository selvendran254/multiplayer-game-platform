import { Router } from 'express';
import { createGame, getHistory, getGameByCode, getReplay, getGameList, getActiveRooms } from '../controllers/gameController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/list', getGameList);
router.get('/rooms/active', authMiddleware, getActiveRooms);
router.post('/create', authMiddleware, createGame);
router.get('/history', authMiddleware, getHistory);
router.get('/replay/:id', authMiddleware, getReplay);
router.get('/:code', authMiddleware, getGameByCode);

export default router;
