# Socket Events

Connect with auth token: `io(SOCKET_URL, { auth: { token } })`

## Client → Server

| Event | Payload | Description |
|-------|---------|-------------|
| `room:create` | `{ type }` | Create a new game room |
| `room:join` | `{ code }` | Join room by code |
| `room:leave` | `{ code }` | Leave a room |
| `room:ready` | `{ code, ready }` | Toggle ready status |
| `room:start` | `{ code }` | Start the game (host) |
| `room:get` | `{ code }` | Fetch room state |
| `game:move` | `{ code, payload }` | Make a game action |
| `game:forfeit` | `{ code }` | Forfeit current game |
| `chat:message` | `{ code, text }` | Send chat message |

### Game move payloads

**Chess:** `{ from: "e2", to: "e4" }`

**Ludo:** `{ action: "roll" }` or `{ action: "move", tokenIndex: 0 }`

**Quiz:** `{ optionIndex: 2 }`

## Server → Client

| Event | Payload | Description |
|-------|---------|-------------|
| `room:update` | `{ code, type, status, players, state }` | Room state changed |
| `room:closed` | — | Room was deleted |
| `game:started` | `{ room }` | Game has started |
| `game:update` | `{ state, event }` | Game state updated |
| `game:over` | `{ winnerId, winner, duration }` | Game finished |
| `chat:message` | `{ id, userId, username, text, timestamp }` | New chat message |

Most client events support an optional callback: `(response) => void`
