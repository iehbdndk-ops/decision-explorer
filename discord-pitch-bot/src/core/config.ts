const parsedDailyLimit = Number(process.env.DAILY_REQUEST_LIMIT ?? "3");

export const DAILY_REQUEST_LIMIT = Number.isInteger(parsedDailyLimit) && parsedDailyLimit > 0
  ? parsedDailyLimit
  : 3;
