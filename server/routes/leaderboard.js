import { Router } from 'express';
import { getTop10, getGlobalStats } from '../controllers/leaderboardController.js';

const router = Router();

router.get('/top10', getTop10);
router.get('/stats', getGlobalStats);

export default router;
