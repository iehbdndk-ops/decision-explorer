import type { Direction, PitchOutput } from "./types.js";

const chooseDirection = (source: string): { direction: Direction; reason: string } => {
  const score = source.length % 3;

  if (score === 0) {
    return {
      direction: "conservative",
      reason: "Source details are still limited, so a low-risk rollout is recommended first."
    };
  }

  if (score === 1) {
    return {
      direction: "neutral",
      reason: "The signal supports measured growth with moderate experimentation."
    };
  }

  return {
    direction: "aggressive",
    reason: "The concept appears timely and differentiated enough for a faster push."
  };
};

export const buildMockPitchOutput = (inputValue: string, references?: string[]): PitchOutput => {
  const { direction, reason } = chooseDirection(inputValue);

  return {
    issue: `Target users struggle to evaluate ${inputValue} quickly and consistently.`,
    keyPoints: [
      "Focus on one repeatable user problem first.",
      "Ship an MVP loop that proves retention before scaling.",
      "Track activation and repeat usage as primary health signals."
    ],
    bullets: [
      "Problem: current workflow is fragmented and slow.",
      "Solution: guided pitch output in one command.",
      "Business value: faster decision-making and stronger alignment."
    ],
    conclusion:
      "This MVP creates a reliable starting point for teams to communicate decisions and next actions.",
    direction,
    directionReason: reason,
    risks: [
      "Output quality may vary without domain-specific grounding.",
      "Users may over-trust generated summaries if no review process exists.",
      "Discord rate limits can affect high-volume usage windows."
    ],
    pitchScript:
      "We help teams turn messy inputs into decision-ready pitch summaries in seconds, directly in Discord, so they can align quickly and execute with confidence.",
    references
  };
};
