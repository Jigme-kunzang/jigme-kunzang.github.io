/**
 * Speech-to-text in French, one sentence at a time.
 *
 * @example
 * const transcript = await recognizer.listenOnce(); // "cible tour Eiffel", or "" if nothing was heard
 */
export interface SpeechRecognizer {
  /**
   * Listens until the user stops talking; never returns null, "" when nothing was heard.
   * @throws VoiceUnavailableError when the browser has no speech recognition or the mic is denied.
   */
  listenOnce(): Promise<string>;
}
