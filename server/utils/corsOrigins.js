/** Comma-separated CLIENT_URL values, e.g. http://localhost:5173,http://192.168.1.10:5173 */
export function getAllowedOrigins() {
  const raw = process.env.CLIENT_URL || 'http://localhost:5173';
  return raw.split(',').map((o) => o.trim()).filter(Boolean);
}

export function corsOriginCheck(origin, callback) {
  const allowed = getAllowedOrigins();
  if (!origin || allowed.includes(origin) || allowed.includes('*')) {
    callback(null, true);
    return;
  }
  callback(new Error(`CORS blocked: ${origin}`));
}
