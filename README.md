# Multiplayer Game Platform

Real-time multiplayer gaming platform with Chess, Ludo, and Quiz games. Built with React, Node.js, Socket.io, MongoDB, and Redis.

## Features

- User authentication (register, login, JWT)
- Real-time game rooms with invite codes
- Live chat during games
- Turn timers and game-over handling
- Global leaderboard
- Three game types: Chess, Ludo, Quiz

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React, Vite, React Router, Socket.io |
| Backend  | Node.js, Express, Socket.io         |
| Database | MongoDB (Mongoose)                  |
| Cache    | Redis                               |
| Auth     | JWT, bcrypt                         |

## Project Structure

```
multiplayer-game-platform/
├── client/     React frontend
├── server/     Node.js backend
└── docs/       API & socket documentation
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB running locally or a cloud URI
- Redis running locally or a cloud URL

### Server Setup

```bash
cd server
cp .env.example .env   # edit with your values
npm install
npm run dev
```

### Client Setup

```bash
cd client
cp .env.example .env   # edit with your values
npm install
npm run dev
```

### Environment Variables

**Server** (`server/.env`):
- `PORT` — server port (default 5000)
- `MONGO_URI` — MongoDB connection string
- `JWT_SECRET` — secret for signing tokens
- `REDIS_URL` — Redis connection URL
- `CLIENT_URL` — frontend origin for CORS

**Client** (`client/.env`):
- `VITE_API_URL` — backend REST API URL
- `VITE_SOCKET_URL` — backend Socket.io URL

## Documentation

- [API Endpoints](docs/API.md)
- [Socket Events](docs/SOCKET_EVENTS.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)

## License

MIT
