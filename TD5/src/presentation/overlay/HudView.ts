import type { AppState, HeadingState } from "../../application/AppState";
import type { AppStateStore } from "../../application/AppStateStore";
import type { NorthReference } from "../../domain/angles/Heading";
import type { HeadingAccuracy } from "../../domain/angles/HeadingAccuracy";
import { createElement } from "../dom";
import { gestureStatusText } from "./gestureStatusText";
import { navigationText } from "./navigationText";

const REFERENCE_LABELS: Readonly<Record<NorthReference, string>> = {
  magnetic: "nord magnétique",
  true: "vrai nord",
};

function accuracyLabel(accuracy: HeadingAccuracy): string {
  return accuracy.status === "known"
    ? `précision ±${Math.round(accuracy.degrees)}°`
    : "précision inconnue";
}

export class HudView {
  private readonly root = createElement("section", "hud");
  private readonly headingText = createElement("p", "hud__heading", "--°");
  private readonly detailText = createElement("p", "hud__detail", "En attente du capteur…");
  private readonly navigationLine = createElement("p", "hud__navigation");
  private readonly gestureLine = createElement("p", "hud__gesture");

  constructor(
    private readonly container: HTMLElement,
    private readonly store: AppStateStore,
  ) {}

  show(): void {
    this.root.append(this.headingText, this.detailText, this.navigationLine, this.gestureLine);
    this.container.append(this.root);
    this.store.subscribe((state) => this.render(state));
  }

  private render(state: AppState): void {
    this.renderHeading(state.heading);
    this.navigationLine.textContent = navigationText(state);
    this.gestureLine.textContent = gestureStatusText(state);
    this.root.classList.toggle("hud--paused", state.paused);
  }

  private renderHeading(headingState: HeadingState): void {
    if (headingState.status !== "ready") return;
    const { heading } = headingState;
    this.headingText.textContent = `${heading.roundedDegrees()}° ${heading.cardinal()}`;
    this.detailText.textContent = `${REFERENCE_LABELS[heading.reference]} · ${accuracyLabel(heading.accuracy)}`;
  }
}
