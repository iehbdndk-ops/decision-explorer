import { buildMockPitchOutput } from "../core/formatter.js";
import type { PitchOutput } from "../core/types.js";

export const generateExplorationOutput = (
  inputValue: string,
  references?: string[]
): PitchOutput => buildMockPitchOutput(inputValue, references);
