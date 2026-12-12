import type { AppStateStore } from "../../application/AppStateStore";
import { createElement } from "../dom";

export class ErrorBanner {
  private readonly root = createElement("aside", "error-banner");
  private readonly list = createElement("ul", "error-banner__list");
  private readonly closeButton = createElement("button", "error-banner__close", "Fermer");
  private renderedNotices: readonly string[] = [];

  constructor(
    private readonly container: HTMLElement,
    private readonly store: AppStateStore,
    private readonly onDismiss: () => void,
  ) {}

  show(): void {
    this.root.setAttribute("role", "alert");
    this.root.hidden = true;
    this.closeButton.type = "button";
    this.closeButton.addEventListener("click", () => this.onDismiss());
    this.root.append(this.list, this.closeButton);
    this.container.append(this.root);
    this.store.subscribe((state) => this.render(state.notices));
  }

  private render(notices: readonly string[]): void {
    if (notices === this.renderedNotices) return;
    this.renderedNotices = notices;
    this.root.hidden = notices.length === 0;
    this.list.replaceChildren(...notices.map((notice) => createElement("li", "", notice)));
  }
}
