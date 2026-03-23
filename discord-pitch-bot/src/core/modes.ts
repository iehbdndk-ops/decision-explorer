export const isYouTubeUrl = (value: string): boolean => {
  const trimmed = value.trim();
  return /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+/i.test(trimmed);
};
