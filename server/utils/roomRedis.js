import { getRedis } from '../config/redis.js';

const ROOM_PREFIX = 'room:';
const TTL = 3600;

export async function saveRoomToRedis(code, room) {
  try {
    const redis = getRedis();
    if (redis.status !== 'ready') return;
    await redis.setex(`${ROOM_PREFIX}${code}`, TTL, JSON.stringify(room));
  } catch {
    /* fallback to memory only */
  }
}

export async function loadRoomFromRedis(code) {
  try {
    const redis = getRedis();
    if (redis.status !== 'ready') return null;
    const data = await redis.get(`${ROOM_PREFIX}${code}`);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export async function deleteRoomFromRedis(code) {
  try {
    const redis = getRedis();
    if (redis.status !== 'ready') return;
    await redis.del(`${ROOM_PREFIX}${code}`);
  } catch {
    /* ignore */
  }
}

export async function loadAllRoomsFromRedis() {
  try {
    const redis = getRedis();
    if (redis.status !== 'ready') return [];
    const keys = await redis.keys(`${ROOM_PREFIX}*`);
    if (!keys.length) return [];
    const values = await redis.mget(keys);
    return values.filter(Boolean).map((v) => JSON.parse(v));
  } catch {
    return [];
  }
}
