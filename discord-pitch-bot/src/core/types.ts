export type Direction = "conservative" | "neutral" | "aggressive";

export type PitchOutput = {
  issue: string;
  keyPoints: string[];
  bullets: string[];
  conclusion: string;
  direction: Direction;
  directionReason: string;
  risks: string[];
  pitchScript: string;
  references?: string[];
};

export type PitchRequestInput = {
  text?: string;
  youtubeUrl?: string;
};

export type StoredPitchRequest = {
  id: number;
  userId: string;
  channelId: string;
  inputType: "text" | "youtube_url";
  inputValue: string;
  outputJson: PitchOutput;
  createdAt: string;
};
