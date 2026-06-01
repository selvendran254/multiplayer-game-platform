import { Router } from 'express';
import {
  getProfile, getStats, updateProfile, uploadAvatar, getAchievements,
  sendFriendRequest, getFriendRequests, respondFriendRequest, getFriends, removeFriend, searchUsers,
  claimDailyChallenge, purchaseShopItem, claimFreeBonus,
} from '../controllers/userController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/profile', authMiddleware, getProfile);
router.get('/stats', authMiddleware, getStats);
router.put('/profile', authMiddleware, updateProfile);
router.post('/avatar', authMiddleware, uploadAvatar);
router.get('/achievements', authMiddleware, getAchievements);
router.get('/friends', authMiddleware, getFriends);
router.get('/friends/requests', authMiddleware, getFriendRequests);
router.post('/friends/request', authMiddleware, sendFriendRequest);
router.post('/friends/respond', authMiddleware, respondFriendRequest);
router.delete('/friends/:friendId', authMiddleware, removeFriend);
router.get('/search', authMiddleware, searchUsers);
router.post('/daily-challenge/claim', authMiddleware, claimDailyChallenge);
router.post('/shop/purchase', authMiddleware, purchaseShopItem);
router.post('/shop/free-bonus', authMiddleware, claimFreeBonus);

export default router;
