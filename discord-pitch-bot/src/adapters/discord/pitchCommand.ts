import {
  ChatInputCommandInteraction,
  SlashCommandBuilder,
  type CacheType
} from "discord.js";
import { DAILY_REQUEST_LIMIT } from "../../core/config.js";
import { createPitch, DailyLimitError } from "../../services/pitchService.js";
import { getTodaysRequestCount } from "../../services/usageService.js";

export const pitchCommand = new SlashCommandBuilder()
  .setName("pitch")
  .setDescription("Generate a JSON pitch output from text or YouTube URL")
  .addStringOption((option) =>
    option
      .setName("text")
      .setDescription("Plain text topic, problem, or idea")
      .setRequired(false)
  )
  .addStringOption((option) =>
    option
      .setName("youtube_url")
      .setDescription("YouTube link to use as input (youtube.com or youtu.be)")
      .setRequired(false)
  );

export const handlePitchCommand = async (
  interaction: ChatInputCommandInteraction<CacheType>
): Promise<void> => {
  const text = interaction.options.getString("text") ?? undefined;
  const youtubeUrl = interaction.options.getString("youtube_url") ?? undefined;

  if (!text && !youtubeUrl) {
    await interaction.reply({
      content: "Please provide either `text` or `youtube_url`.",
      ephemeral: true
    });
    return;
  }

  try {
    const saved = createPitch(interaction.user.id, interaction.channelId, { text, youtubeUrl });
    const requestCountToday = getTodaysRequestCount(interaction.user.id);

    await interaction.reply({
      content: [
        "```json",
        JSON.stringify(saved.outputJson, null, 2),
        "```",
        `requestId: ${saved.id} | today: ${requestCountToday}/${DAILY_REQUEST_LIMIT}`
      ].join("\n")
    });
  } catch (error) {
    const message =
      error instanceof DailyLimitError
        ? error.message
        : error instanceof Error
          ? error.message
          : "Failed to generate pitch.";

    await interaction.reply({
      content: message,
      ephemeral: true
    });
  }
};
