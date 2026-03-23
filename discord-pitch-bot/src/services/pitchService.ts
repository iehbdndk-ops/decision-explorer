import { DAILY_REQUEST_LIMIT } from "../core/config.js";
import { isYouTubeUrl } from "../core/modes.js";
import type { PitchRequestInput, StoredPitchRequest } from "../core/types.js";
import {
  countUserRequestsToday,
  saveLimitExceededLog,
  savePitchRequestAndArtifact
} from "../db/repositories.js";
import { generateExplorationOutput } from "./explorationService.js";

export class DailyLimitError extends Error {
  constructor(limit: number) {
    super(`Daily limit reached (${limit} requests/day). Try again tomorrow.`);
    this.name = "DailyLimitError";
  }
}

const resolveInput = (input: PitchRequestInput): { inputType: "text" | "youtube_url"; inputValue: string } => {
  if (input.youtubeUrl) {
    if (!isYouTubeUrl(input.youtubeUrl)) {
      throw new Error("Invalid YouTube URL. Please provide a youtube.com or youtu.be link.");
    }
    return { inputType: "youtube_url", inputValue: input.youtubeUrl.trim() };
  }

  if (input.text?.trim()) {
    return { inputType: "text", inputValue: input.text.trim() };
  }

  throw new Error("Provide either text or a YouTube URL.");
};

export const createPitch = (
  userId: string,
  channelId: string,
  input: PitchRequestInput
): StoredPitchRequest => {
  const todaysCount = countUserRequestsToday(userId);
  if (todaysCount >= DAILY_REQUEST_LIMIT) {
    const message = `Daily request limit exceeded (${todaysCount}/${DAILY_REQUEST_LIMIT}).`;
    saveLimitExceededLog(userId, message);
    throw new DailyLimitError(DAILY_REQUEST_LIMIT);
  }

  const normalized = resolveInput(input);
  const references = normalized.inputType === "youtube_url" ? [normalized.inputValue] : undefined;
  const output = generateExplorationOutput(normalized.inputValue, references);

  return savePitchRequestAndArtifact({
    discordUserId: userId,
    channelId,
    inputType: normalized.inputType,
    inputValue: normalized.inputValue,
    output
  });
};
