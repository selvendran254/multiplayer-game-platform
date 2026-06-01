const hits = new Map();

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    return String(forwarded).split(',')[0].trim().replace('::ffff:', '');
  }
  return (req.ip || req.socket?.remoteAddress || 'unknown').replace('::ffff:', '');
}

export function rateLimit({ windowMs = 60000, max = 100, keyFn } = {}) {
  return (req, res, next) => {
    const key = keyFn ? keyFn(req) : getClientIp(req);
    const now = Date.now();
    const entry = hits.get(key) || { count: 0, start: now };

    if (now - entry.start > windowMs) {
      entry.count = 0;
      entry.start = now;
    }

    entry.count += 1;
    hits.set(key, entry);

    if (entry.count > max) {
      return res.status(429).json({ message: 'Too many requests. Please slow down.' });
    }
    next();
  };
}

export function socketRateLimit(socket, event, maxPerMinute = 60) {
  if (!socket._rateLimits) socket._rateLimits = {};
  const now = Date.now();
  const entry = socket._rateLimits[event] || { count: 0, start: now };

  if (now - entry.start > 60000) {
    entry.count = 0;
    entry.start = now;
  }
  entry.count += 1;
  socket._rateLimits[event] = entry;
  return entry.count <= maxPerMinute;
}

export function clearRateLimits() {
  hits.clear();
}
