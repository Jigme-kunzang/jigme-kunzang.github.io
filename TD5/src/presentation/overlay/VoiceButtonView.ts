import type { AppState, VoiceState } from "../../application/AppState";
import type { AppStateStore } from "../../application/AppStateStore";
import { createElement } from "../dom";

const BUTTON_LABELS: Readonly<Record<VoiceState["status"], string>> = {
  idle: "🎤 Parler",
  listening: "👂 J'écoute…",
  answered: "🎤 Parler",
};

const VOICE_HINT = "Commande vocale : « cap », « cible tour Eiffel », « pause »…";

export class VoiceButtonView {
  private readonly root = createElement("section", "voice");
  private readonly button = createElement("button", "voice__button", BUTTON_LABELS.idle);
  private readonly reply = createElement("p", "voice__reply");

  constructor(
    private readonly container: HTMLElement,
    private readonly store: AppStateStore,
    private readonly onListen: () => void,
  ) {}

  show(): void {
    this.root.hidden = true;
    this.button.type = "button";
    this.button.title = VOICE_HINT;
    this.button.setAttribute("aria-label", VOICE_HINT);
    this.button.addEventListener("click", () => this.onListen());
    this.reply.setAttribute("aria-live", "polite");
    this.root.append(this.button, this.reply);
    this.container.append(this.root);
    this.store.subscribe((state) => this.render(state));
  }

  private render({ phase, voice }: AppState): void {
    this.root.hidden = phase !== "running";
    this.button.disabled = voice.status === "listening";
    this.button.textContent = BUTTON_LABELS[voice.status];
    this.reply.textContent = voice.status === "answered" ? voice.reply : "";
  }
}
