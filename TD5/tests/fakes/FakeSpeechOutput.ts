import type { SpeechOutput } from "../../src/ports/SpeechOutput";

export class FakeSpeechOutput implements SpeechOutput {
  private readonly sentences: string[] = [];

  say(text: string): void {
    this.sentences.push(text);
  }

  spoken(): readonly string[] {
    return this.sentences;
  }
}
