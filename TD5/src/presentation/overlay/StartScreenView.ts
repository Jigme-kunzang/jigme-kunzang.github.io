import type { AppPhase } from "../../application/AppState";
import type { AppStateStore } from "../../application/AppStateStore";
import { createElement } from "../dom";

const BUTTON_LABELS: Readonly<Record<AppPhase, string>> = {
  idle: "Démarrer",
  starting: "Démarrage…",
  running: "Démarrer",
  failed: "Réessayer",
};

const EXPLANATION =
  "Au démarrage, l'application demande la boussole, la caméra et la position. " +
  "Les images sont analysées sur votre téléphone et n'en sortent jamais.";

export class StartScreenView {
  private readonly root = createElement("section", "start-screen");
  private readonly button = createElement("button", "start-screen__button", BUTTON_LABELS.idle);

  constructor(
    private readonly container: HTMLElement,
    private readonly store: AppStateStore,
    private readonly onStart: () => void,
  ) {}

  show(): void {
    this.button.type = "button";
    this.button.addEventListener("click", () => this.onStart());
    this.root.append(
      createElement("h1", "start-screen__title", "Boussole 3D"),
      createElement("p", "start-screen__text", EXPLANATION),
      this.button,
    );
    this.container.append(this.root);
    this.store.subscribe((state) => this.render(state.phase));
  }

  private render(phase: AppPhase): void {
    this.root.hidden = phase === "running";
    this.button.disabled = phase === "starting";
    this.button.textContent = BUTTON_LABELS[phase];
  }
}
