import type { SpeechOutput } from "../../ports/SpeechOutput";

export class SpeechSynthesisOutput implements SpeechOutput {
  say(text: string): void {
    if (!("speechSynthesis" in window)) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "fr-FR";
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }
}
