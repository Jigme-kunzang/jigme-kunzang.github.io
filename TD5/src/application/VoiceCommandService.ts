import type { NavigationTarget } from "../domain/geo/NavigationTarget";
import {
  parseVoiceCommand,
  type VoiceAction,
  type VoiceIntent,
} from "../domain/voice/parseVoiceCommand";
import type { SpeechOutput } from "../ports/SpeechOutput";
import type { SpeechRecognizer } from "../ports/SpeechRecognizer";
import type { AppStateStore } from "./AppStateStore";
import type { Command } from "./commands/Command";
import { reportError } from "./reportError";
import { actionReply, fallbackReply, targetReply } from "./voiceReplies";

export interface TargetSetter {
  setTarget(target: NavigationTarget): void;
}

export interface VoiceCommandServiceDeps {
  readonly recognizer: SpeechRecognizer;
  readonly speech: SpeechOutput;
  readonly store: AppStateStore;
  readonly navigation: TargetSetter;
  readonly commands: ReadonlyMap<VoiceAction, Command>;
  readonly places: readonly NavigationTarget[];
}

export class VoiceCommandService {
  constructor(private readonly deps: VoiceCommandServiceDeps) {}

  async listen(): Promise<void> {
    const { recognizer, store, places } = this.deps;
    if (store.getState().voice.status === "listening") return;
    store.update({ voice: { status: "listening" } });
    try {
      const transcript = await recognizer.listenOnce();
      this.answer(this.respondTo(parseVoiceCommand(transcript, places)));
    } catch (error) {
      store.update({ voice: { status: "idle" } });
      reportError(store, error);
    }
  }

  private respondTo(intent: VoiceIntent): string {
    const { store, navigation, commands, places } = this.deps;
    if (intent.kind === "go-to") {
      navigation.setTarget(intent.target);
      return targetReply(intent.target);
    }
    if (intent.kind !== "action") return fallbackReply(intent, places);
    commands.get(intent.action)?.execute();
    return actionReply(intent.action, store.getState());
  }

  private answer(reply: string): void {
    this.deps.store.update({ voice: { status: "answered", reply } });
    this.deps.speech.say(reply);
  }
}
