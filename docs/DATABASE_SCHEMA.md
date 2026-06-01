# Database Schema

## User

| Field | Type | Description |
|-------|------|-------------|
| username | String | Unique display name |
| email | String | Unique email |
| password | String | bcrypt hash |
| avatar | String | Avatar URL |
| stats.gamesPlayed | Number | Total games |
| stats.wins | Number | Wins |
| stats.losses | Number | Losses |
| stats.totalScore | Number | Cumulative score |

## Game

| Field | Type | Description |
|-------|------|-------------|
| type | String | chess, ludo, quiz |
| roomCode | String | 6-char room code |
| players | Array | `{ userId, username, score, color }` |
| moves | Array | Move history |
| state | Mixed | Serialized game state |
| winner | ObjectId | Ref to User |
| status | String | waiting, active, finished |
| duration | Number | Seconds |

## Score

| Field | Type | Description |
|-------|------|-------------|
| userId | ObjectId | Ref to User |
| gameType | String | chess, ludo, quiz |
| points | Number | Leaderboard points |
| rank | Number | Cached rank |

Index: `{ gameType: 1, points: -1 }`
