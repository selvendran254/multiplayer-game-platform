import { Router } from 'express';
import {
  createTournament, joinTournament, startTournament, listTournaments, getTournament,
} from '../controllers/tournamentController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', listTournaments);
router.post('/create', authMiddleware, createTournament);
router.get('/:id', getTournament);
router.post('/:id/join', authMiddleware, joinTournament);
router.post('/:id/start', authMiddleware, startTournament);

export default router;
