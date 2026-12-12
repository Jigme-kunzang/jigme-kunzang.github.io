import { createElement } from "../dom";

export type SimulatedAxis = "heading" | "beta" | "gamma" | "accuracy";
export type SimulationValues = Readonly<Record<SimulatedAxis, number>>;
export type SimulationListener = (values: SimulationValues) => void;

interface SliderDefinition {
  readonly axis: SimulatedAxis;
  readonly label: string;
  readonly min: number;
  readonly max: number;
}

const SLIDERS: readonly SliderDefinition[] = [
  { axis: "heading", label: "Cap", min: 0, max: 359 },
  { axis: "beta", label: "Tangage (beta)", min: 0, max: 180 },
  { axis: "gamma", label: "Roulis (gamma)", min: -90, max: 90 },
  { axis: "accuracy", label: "Précision", min: -1, max: 60 },
];

export class SimulationPanelView {
  private readonly root = createElement("form", "simulation-panel");
  private values: SimulationValues;

  constructor(
    private readonly container: HTMLElement,
    initialValues: SimulationValues,
    private readonly onChange: SimulationListener,
  ) {
    this.values = initialValues;
  }

  show(): void {
    this.root.append(createElement("p", "simulation-panel__title", "Mode simulation"));
    SLIDERS.forEach((slider) => this.root.append(this.createSlider(slider)));
    this.container.append(this.root);
  }

  private createSlider(slider: SliderDefinition): HTMLLabelElement {
    const label = createElement("label", "simulation-panel__slider", slider.label);
    const input = createElement("input", "");
    Object.assign(input, { type: "range", min: slider.min, max: slider.max });
    input.value = String(this.values[slider.axis]);
    input.addEventListener("input", () => this.changeValue(slider.axis, Number(input.value)));
    label.append(input);
    return label;
  }

  private changeValue(axis: SimulatedAxis, value: number): void {
    this.values = { ...this.values, [axis]: value };
    this.onChange(this.values);
  }
}
