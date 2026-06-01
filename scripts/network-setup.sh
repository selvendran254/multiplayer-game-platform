#!/usr/bin/env bash
# Configure for LAN access — other PCs open http://YOUR_IP:5173
set -e

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

IP="${HOST_IP:-$(hostname -I 2>/dev/null | awk '{print $1}')}"

if [ -z "$IP" ]; then
  echo "Could not detect IP. Set manually: HOST_IP=192.168.x.x ./scripts/network-setup.sh"
  exit 1
fi

echo "Using LAN IP: $IP"

SERVER_ENV="$ROOT/server/.env"
if [ ! -f "$SERVER_ENV" ]; then
  cp "$ROOT/server/.env.example" "$SERVER_ENV"
fi

if grep -q '^CLIENT_URL=' "$SERVER_ENV"; then
  sed -i "s|^CLIENT_URL=.*|CLIENT_URL=http://localhost:5173,http://${IP}:5173|" "$SERVER_ENV"
else
  echo "CLIENT_URL=http://localhost:5173,http://${IP}:5173" >> "$SERVER_ENV"
fi

if ! grep -q '^HOST=' "$SERVER_ENV"; then
  echo "HOST=0.0.0.0" >> "$SERVER_ENV"
fi

# Client uses Vite proxy (/api) — same config for localhost + LAN IP
cat > "$ROOT/client/.env" << 'EOF'
VITE_API_URL=/api
VITE_SOCKET_URL=
EOF

echo ""
echo "============================================"
echo "  Network mode ready!"
echo "============================================"
echo ""
echo "  Your PC:           http://localhost:5173"
echo "  Other systems:     http://${IP}:5173"
echo ""
echo "  Start (3 steps):"
echo "    1) docker start mpg-mongo newproject-redis-1"
echo "    2) cd server && npm run dev"
echo "    3) cd client && npm run dev"
echo ""
echo "  Firewall if blocked:"
echo "    sudo ufw allow 5173/tcp && sudo ufw allow 5000/tcp"
echo "============================================"
