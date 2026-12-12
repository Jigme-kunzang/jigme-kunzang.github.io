import type { SpeechRecognizer } from "../../ports/SpeechRecognizer";
import { VoiceUnavailableError } from "../../shared/errors/VoiceUnavailableError";

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  abort(): void;
}

type RecognitionConstructor = new () => BrowserSpeechRecognition;

interface SpeechRecognitionWindow {
  readonly SpeechRecognition?: RecognitionConstructor;
  readonly webkitSpeechRecognition?: RecognitionConstructor;
}

const ERRORS_BY_CODE: Readonly<
  Partial<Record<SpeechRecognitionErrorCode, () => VoiceUnavailableError>>
> = {
  "not-allowed": () => VoiceUnavailableError.permissionDenied(),
  "service-not-allowed": () => VoiceUnavailableError.permissionDenied(),
  network: () => VoiceUnavailableError.networkRequired(),
  "audio-capture": () => VoiceUnavailableError.notSupported(),
  "language-not-supported": () => VoiceUnavailableError.notSupported(),
};

function recognitionConstructors(): RecognitionConstructor[] {
  const speechWindow = window as Window & SpeechRecognitionWindow;
  return [speechWindow.SpeechRecognition, speechWindow.webkitSpeechRecognition].filter(
    (constructor): constructor is RecognitionConstructor => constructor !== undefined,
  );
}

function createFrenchRecognition(Recognition: RecognitionConstructor): BrowserSpeechRecognition {
  const recognition = new Recognition();
  recognition.lang = "fr-FR";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  return recognition;
}

function listenWith(recognition: BrowserSpeechRecognition, timeoutMs: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const heard: string[] = [];
    const finish = () => {
      window.clearTimeout(timeoutId);
      resolve(heard.join(" "));
    };
    const timeoutId = window.setTimeout(() => {
      recognition.abort();
      finish();
    }, timeoutMs);
    recognition.onresult = (event) => heard.push(event.results[0]?.[0]?.transcript ?? "");
    recognition.onerror = (event) => {
      const toError = ERRORS_BY_CODE[event.error];
      if (toError) reject(toError());
    };
    recognition.onend = finish;
    recognition.start();
  });
}

export class WebSpeechRecognizer implements SpeechRecognizer {
  constructor(private readonly listenTimeoutMs: number) {}

  static isSupported(): boolean {
    return recognitionConstructors().length > 0;
  }

  listenOnce(): Promise<string> {
    const [Recognition] = recognitionConstructors();
    if (!Recognition) return Promise.reject(VoiceUnavailableError.notSupported());
    return listenWith(createFrenchRecognition(Recognition), this.listenTimeoutMs);
  }
}
