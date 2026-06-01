import Redis from 'ioredis';

let redis = null;

export function getRedis() {
  if (!redis) {
    const url = process.env.REDIS_URL || 'redis://localhost:6379';
    redis = new Redis(url, {
      maxRetriesPerRequest: 3,
      lazyConnect: true,
    });

    redis.on('error', (err) => {
      console.warn('Redis error:', err.message);
    });
  }
  return redis;
}

export async function connectRedis() {
  const client = getRedis();
  try {
    await client.connect();
    console.log('Redis connected');
  } catch (err) {
    console.warn('Redis unavailable, using in-memory fallback:', err.message);
  }
  return client;
}
