import { db } from "./init.js";
import type { PitchOutput, StoredPitchRequest } from "../core/types.js";

type UserRow = { id: number };

type StoredRow = {
  request_id: number;
  discord_user_id: string;
  channel_id: string;
  input_type: "text" | "youtube_url";
  input_value: string;
  content_json: string;
  created_at: string;
};

const getOrCreateUser = (discordUserId: string): number => {
  db.prepare(
    "INSERT INTO users (discord_user_id) VALUES (?) ON CONFLICT(discord_user_id) DO NOTHING"
  ).run(discordUserId);

  const user = db.prepare("SELECT id FROM users WHERE discord_user_id = ?").get(discordUserId) as UserRow;
  return user.id;
};

const ensureCreditsRow = (userId: number): void => {
  db.prepare(
    "INSERT INTO credits (user_id, balance, updated_at) VALUES (?, 0, CURRENT_TIMESTAMP) ON CONFLICT(user_id) DO NOTHING"
  ).run(userId);
};

export const countUserRequestsToday = (discordUserId: string): number => {
  const row = db
    .prepare(
      `SELECT COUNT(*) as total
       FROM requests r
       JOIN users u ON u.id = r.user_id
       WHERE u.discord_user_id = ?
       AND date(r.created_at) = date('now')`
    )
    .get(discordUserId) as { total: number };

  return row.total;
};

const addLog = (requestId: number | null, level: string, message: string): void => {
  db.prepare(
    `INSERT INTO logs (request_id, level, message)
     VALUES (?, ?, ?)`
  ).run(requestId, level, message);
};

export const savePitchRequestAndArtifact = (params: {
  discordUserId: string;
  channelId: string;
  inputType: "text" | "youtube_url";
  inputValue: string;
  output: PitchOutput;
}): StoredPitchRequest => {
  const userId = getOrCreateUser(params.discordUserId);
  ensureCreditsRow(userId);

  const requestInsert = db.prepare(
    `INSERT INTO requests (user_id, channel_id, input_type, input_value)
     VALUES (?, ?, ?, ?)`
  );

  const requestResult = requestInsert.run(userId, params.channelId, params.inputType, params.inputValue);
  const requestId = Number(requestResult.lastInsertRowid);

  db.prepare(
    `INSERT INTO artifacts (request_id, artifact_type, content_json)
     VALUES (?, 'pitch_output', ?)`
  ).run(requestId, JSON.stringify(params.output));

  addLog(requestId, "info", "Pitch request saved successfully.");

  const row = db
    .prepare(
      `SELECT
        r.id as request_id,
        u.discord_user_id,
        r.channel_id,
        r.input_type,
        r.input_value,
        a.content_json,
        r.created_at
      FROM requests r
      JOIN users u ON u.id = r.user_id
      JOIN artifacts a ON a.request_id = r.id
      WHERE r.id = ?
      ORDER BY a.id DESC
      LIMIT 1`
    )
    .get(requestId) as StoredRow;

  return {
    id: row.request_id,
    userId: row.discord_user_id,
    channelId: row.channel_id,
    inputType: row.input_type,
    inputValue: row.input_value,
    outputJson: JSON.parse(row.content_json) as PitchOutput,
    createdAt: row.created_at
  };
};

export const saveLimitExceededLog = (discordUserId: string, message: string): void => {
  const userId = getOrCreateUser(discordUserId);
  ensureCreditsRow(userId);
  addLog(null, "warn", `[${discordUserId}] ${message}`);
};
