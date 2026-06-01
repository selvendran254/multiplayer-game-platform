import User from '../models/User.js';
import Score from '../models/Score.js';
import FriendRequest from '../models/FriendRequest.js';
import { ACHIEVEMENTS, checkAchievements, getTodayKey } from '../utils/achievements.js';

const SHOP_CATALOG = {
  avatar_hero: { price: 50, type: 'avatar', value: '🦸' },
  avatar_crown: { price: 100, type: 'avatar', value: '👑' },
  avatar_dragon: { price: 150, type: 'avatar', value: '🐉' },
  avatar_rocket: { price: 75, type: 'avatar', value: '🚀' },
  avatar_alien: { price: 80, type: 'avatar', value: '👽' },
  theme_neon: { price: 200, type: 'theme', value: 'neon' },
  theme_gold: { price: 250, type: 'theme', value: 'gold' },
  boost_xp: { price: 30, type: 'boost', value: '24h' },
};

export async function getProfile(req, res, next) {
  try {
    const user = await User.findById(req.user.id).select('-password -refreshToken').populate('friends', 'username avatar isOnline stats');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    next(err);
  }
}

export async function getStats(req, res, next) {
  try {
    const user = await User.findById(req.user.id).select('stats username elo coins seasonStats dailyChallenge');
    if (!user) return res.status(404).json({ message: 'User not found' });
    const scores = await Score.find({ userId: req.user.id }).sort({ points: -1 });
    res.json({ username: user.username, stats: user.stats, elo: user.elo, coins: user.coins, seasonStats: user.seasonStats, dailyChallenge: user.dailyChallenge, scores });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const { bio, settings } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (bio !== undefined) user.bio = bio.slice(0, 200);
    if (settings) user.settings = { ...user.settings, ...settings };
    await user.save();
    res.json(user);
  } catch (err) {
    next(err);
  }
}

export async function uploadAvatar(req, res, next) {
  try {
    const { avatar } = req.body;
    const user = await User.findByIdAndUpdate(req.user.id, { avatar }, { new: true }).select('-password');
    res.json(user);
  } catch (err) {
    next(err);
  }
}

export async function getAchievements(req, res, next) {
  try {
    const user = await User.findById(req.user.id).select('achievements');
    const list = ACHIEVEMENTS.map((a) => ({
      ...a,
      unlocked: user.achievements.some((ua) => ua.id === a.id),
      unlockedAt: user.achievements.find((ua) => ua.id === a.id)?.unlockedAt,
    }));
    res.json(list);
  } catch (err) {
    next(err);
  }
}

export async function sendFriendRequest(req, res, next) {
  try {
    const { username } = req.body;
    const target = await User.findOne({ username });
    if (!target) return res.status(404).json({ message: 'User not found' });
    if (String(target._id) === req.user.id) return res.status(400).json({ message: 'Cannot add yourself' });

    const request = await FriendRequest.findOneAndUpdate(
      { from: req.user.id, to: target._id },
      { status: 'pending' },
      { upsert: true, new: true }
    );
    res.json(request);
  } catch (err) {
    next(err);
  }
}

export async function getFriendRequests(req, res, next) {
  try {
    const incoming = await FriendRequest.find({ to: req.user.id, status: 'pending' }).populate('from', 'username avatar');
    const outgoing = await FriendRequest.find({ from: req.user.id, status: 'pending' }).populate('to', 'username avatar');
    res.json({ incoming, outgoing });
  } catch (err) {
    next(err);
  }
}

export async function respondFriendRequest(req, res, next) {
  try {
    const { requestId, accept } = req.body;
    const request = await FriendRequest.findById(requestId);
    if (!request || String(request.to) !== req.user.id) {
      return res.status(404).json({ message: 'Request not found' });
    }

    request.status = accept ? 'accepted' : 'rejected';
    await request.save();

    if (accept) {
      await User.findByIdAndUpdate(req.user.id, { $addToSet: { friends: request.from } });
      await User.findByIdAndUpdate(request.from, { $addToSet: { friends: req.user.id } });
    }
    res.json({ message: accept ? 'Friend added' : 'Request rejected' });
  } catch (err) {
    next(err);
  }
}

export async function getFriends(req, res, next) {
  try {
    const user = await User.findById(req.user.id).populate('friends', 'username avatar isOnline stats elo');
    res.json(user.friends);
  } catch (err) {
    next(err);
  }
}

export async function removeFriend(req, res, next) {
  try {
    const { friendId } = req.params;
    await User.findByIdAndUpdate(req.user.id, { $pull: { friends: friendId } });
    await User.findByIdAndUpdate(friendId, { $pull: { friends: req.user.id } });
    res.json({ message: 'Friend removed' });
  } catch (err) {
    next(err);
  }
}

export async function searchUsers(req, res, next) {
  try {
    const { q } = req.query;
    if (!q?.trim()) return res.json([]);
    const users = await User.find({
      username: new RegExp(q, 'i'),
      _id: { $ne: req.user.id },
    }).select('username avatar isOnline').limit(10);
    res.json(users);
  } catch (err) {
    next(err);
  }
}

export async function claimDailyChallenge(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    const today = getTodayKey();
    if (user.dailyChallenge?.date !== today) {
      user.dailyChallenge = { date: today, wins: 0, completed: false };
    }
    if ((user.dailyChallenge.wins || 0) < 3) {
      return res.status(400).json({ message: 'Win 3 games today to claim reward' });
    }
    if (user.dailyChallenge.completed) {
      return res.status(400).json({ message: 'Already claimed today' });
    }
    user.dailyChallenge.completed = true;
    user.coins += 50;
    const unlocked = checkAchievements(user, 'daily');
    unlocked.forEach((id) => {
      if (!user.achievements.some((a) => a.id === id)) {
        user.achievements.push({ id, unlockedAt: new Date() });
      }
    });
    await user.save();
    res.json({ coins: user.coins, reward: 50, achievements: unlocked });
  } catch (err) {
    next(err);
  }
}

export async function purchaseShopItem(req, res, next) {
  try {
    const { itemId } = req.body;
    const item = SHOP_CATALOG[itemId];
    if (!item) return res.status(400).json({ message: 'Invalid item' });

    const user = await User.findById(req.user.id);
    if (!user.settings) user.settings = {};
    if (!user.settings.ownedItems) user.settings.ownedItems = [];

    if (user.settings.ownedItems.includes(itemId)) {
      return res.status(400).json({ message: 'Already owned' });
    }
    if (user.coins < item.price) {
      return res.status(400).json({ message: 'Not enough coins' });
    }

    user.coins -= item.price;
    user.settings.ownedItems.push(itemId);

    if (item.type === 'avatar') user.avatar = item.value;
    if (item.type === 'theme') user.settings.roomTheme = item.value;
    if (item.type === 'boost') {
      user.settings.xpBoostUntil = new Date(Date.now() + 24 * 60 * 60 * 1000);
    }

    await user.save();
    res.json({ coins: user.coins, avatar: user.avatar, settings: user.settings, message: 'Purchase successful!' });
  } catch (err) {
    next(err);
  }
}

export async function claimFreeBonus(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    const today = getTodayKey();
    const key = `freeBonus_${today}`;
    if (user.settings?.ownedItems?.includes(key)) {
      return res.status(400).json({ message: 'Free bonus already claimed today' });
    }
    if (!user.settings) user.settings = {};
    if (!user.settings.ownedItems) user.settings.ownedItems = [];
    user.settings.ownedItems.push(key);
    user.coins += 25;
    await user.save();
    res.json({ coins: user.coins, reward: 25 });
  } catch (err) {
    next(err);
  }
}
