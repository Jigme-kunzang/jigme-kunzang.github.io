import type { AppStateStore } from "../../application/AppStateStore";
import type { CalibrationStatus } from "../../domain/calibration/calibrationStatus";
import { createElement } from "../dom";

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
const FIGURE_EIGHT_PATH =
  "M60 30 C75 5 110 5 110 30 C110 55 75 55 60 30 C45 5 10 5 10 30 C10 55 45 55 60 30 Z";

const CALIBRATION_MESSAGES: Readonly<Partial<Record<CalibrationStatus, string>>> = {
  needed:
    "Précision faible : éloignez-vous des objets métalliques et décrivez lentement un 8 " +
    "avec le téléphone, deux ou trois fois.",
  requested: "Décrivez lentement un 8 avec le téléphone, deux ou trois fois, puis touchez Terminé.",
};

function svgElement(tag: string, attributes: Readonly<Record<string, string>>): SVGElement {
  const element = document.createElementNS(SVG_NAMESPACE, tag);
  Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
  return element;
}

function createFigureEightAnimation(): SVGElement {
  const svg = svgElement("svg", { viewBox: "0 0 120 60", class: "calibration__animation" });
  const track = svgElement("path", { d: FIGURE_EIGHT_PATH, class: "calibration__track" });
  const phone = svgElement("rect", { x: "-5", y: "-8", width: "10", height: "16", rx: "2" });
  phone.setAttribute("class", "calibration__phone");
  phone.append(
    svgElement("animateMotion", {
      dur: "2.4s",
      repeatCount: "indefinite",
      rotate: "auto",
      path: FIGURE_EIGHT_PATH,
    }),
  );
  svg.setAttribute("aria-hidden", "true");
  svg.append(track, phone);
  return svg;
}

export class CalibrationView {
  private readonly root = createElement("section", "calibration");
  private readonly message = createElement("p", "calibration__text");
  private readonly doneButton = createElement("button", "calibration__button", "Terminé");

  constructor(
    private readonly container: HTMLElement,
    private readonly store: AppStateStore,
    private readonly onDone: () => void,
  ) {}

  show(): void {
    this.root.hidden = true;
    this.root.setAttribute("aria-live", "polite");
    this.doneButton.type = "button";
    this.doneButton.addEventListener("click", () => this.onDone());
    const title = createElement("h2", "calibration__title", "Calibrez la boussole");
    this.root.append(title, createFigureEightAnimation(), this.message, this.doneButton);
    this.container.append(this.root);
    this.store.subscribe((state) => this.render(state.calibration));
  }

  private render(calibration: CalibrationStatus): void {
    const message = CALIBRATION_MESSAGES[calibration];
    this.root.hidden = message === undefined;
    this.message.textContent = message ?? "";
  }
}
