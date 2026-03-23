# Discord Pitch Bot (Local MVP)

A simple TypeScript + Node.js Discord bot that provides a `/pitch` slash command.

## What it does

- Accepts either plain `text` or `youtube_url`.
- Returns a fixed JSON-shaped `PitchOutput` object (mock exploration output).
- Saves every successful request/response in local SQLite.
- Enforces a daily per-user usage limit (default: **3**).

## Architecture (simple + local)

- **Discord adapter**: `src/adapters/discord/pitchCommand.ts`
  - Defines slash command options and Discord-specific reply behavior.
- **Core**: `src/core/*`
  - Types, mock formatter logic, and config constants.
- **Service layer**: `src/services/*`
  - `explorationService.ts` generates output.
  - `pitchService.ts` orchestrates input validation + daily limit + persistence.
- **Persistence**: `src/db/*`
  - Initializes SQLite and repositories for writes/reads.

## Output contract

```ts
type PitchOutput = {
  issue: string
  keyPoints: string[]
  bullets: string[]
  conclusion: string
  direction: "conservative" | "neutral" | "aggressive"
  directionReason: string
  risks: string[]
  pitchScript: string
  references?: string[]
}
```

## SQLite tables

Created on startup:
- `users`
- `requests`
- `artifacts`
- `logs`
- `credits`

## Exact local commands (from repository root)

```bash
cd /workspace/decision-explorer/discord-pitch-bot
npm install
cp .env.example .env
```

Edit `.env` and set required values:
- `DISCORD_TOKEN`
- `DISCORD_CLIENT_ID`

Optional values:
- `GUILD_ID` (recommended for faster slash-command updates in development)
- `DB_PATH` (default: `./data/app.db`)
- `DAILY_REQUEST_LIMIT` (default: `3`)

Run development mode:

```bash
cd /workspace/decision-explorer/discord-pitch-bot
npm run dev
```

Build and run locally:

```bash
cd /workspace/decision-explorer/discord-pitch-bot
npm run build
npm start
```

## `/pitch` usage

- `/pitch text:"your topic"`
- `/pitch youtube_url:"https://youtu.be/..."`

If both are omitted, the command returns an error.
If the daily limit is exceeded, the bot returns a limit message.

## MVP scope guardrails

- Local SQLite only.
- Mock generation only (no external model calls yet).
- No OCR, STT, PDF parsing, web UI, or payment features.
