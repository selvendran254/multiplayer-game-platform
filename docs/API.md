# REST API

Base URL: `http://localhost:5000/api`

## Auth

| Method | Endpoint | Auth | Body | Description |
|--------|----------|------|------|-------------|
| POST | `/auth/register` | No | `{ username, email, password }` | Register new user |
| POST | `/auth/login` | No | `{ email, password }` | Login and receive JWT |
| POST | `/auth/logout` | Yes | — | Logout (client clears token) |

## User

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/user/profile` | Yes | Get current user profile |
| GET | `/user/stats` | Yes | Get user stats and scores |

## Game

| Method | Endpoint | Auth | Body | Description |
|--------|----------|------|------|-------------|
| POST | `/game/create` | Yes | `{ type: "chess" \| "ludo" \| "quiz" }` | Create game record |
| GET | `/game/history` | Yes | — | Get finished games for user |
| GET | `/game/:code` | Yes | — | Get game by room code |

## Leaderboard

| Method | Endpoint | Query | Description |
|--------|----------|-------|-------------|
| GET | `/leaderboard/top10` | `?gameType=chess` | Top 10 players |
| GET | `/leaderboard/stats` | — | Global platform stats |

## Health

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Server health check |

All authenticated routes require header: `Authorization: Bearer <token>`
