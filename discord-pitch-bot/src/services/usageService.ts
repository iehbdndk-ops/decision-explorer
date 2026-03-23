import { countUserRequestsToday } from "../db/repositories.js";

export const getTodaysRequestCount = (discordUserId: string): number =>
  countUserRequestsToday(discordUserId);
