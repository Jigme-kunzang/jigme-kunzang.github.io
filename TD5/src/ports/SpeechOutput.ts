/**
 * Text-to-speech in French.
 *
 * @example
 * speech.say("Cap 127 degrés, sud-est.");
 */
export interface SpeechOutput {
  /** Speaks `text`, interrupting the previous sentence; does nothing when speech is unavailable. */
  say(text: string): void;
}
