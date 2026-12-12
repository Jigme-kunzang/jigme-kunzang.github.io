import type { SpeechRecognizer } from "../../src/ports/SpeechRecognizer";

export class FakeSpeechRecognizer implements SpeechRecognizer {
  private transcript = "";
  private holding = false;
  private listenBehavior: () => Promise<void> = () => Promise.resolve();
  private listenCount = 0;

  respondWith(transcript: string): void {
    this.transcript = transcript;
  }

  holdResponses(): void {
    this.holding = true;
  }

  failWith(error: Error): void {
    this.listenBehavior = () => Promise.reject(error);
  }

  async listenOnce(): Promise<string> {
    this.listenCount += 1;
    await this.listenBehavior();
    if (this.holding) return new Promise(() => undefined);
    return this.transcript;
  }

  listenCalls(): number {
    return this.listenCount;
  }
}
