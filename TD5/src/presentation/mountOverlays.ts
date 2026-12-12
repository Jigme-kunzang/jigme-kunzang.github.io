import type { AppStateStore } from "../application/AppStateStore";
import { MiniMapView, type TargetPicker } from "./map/MiniMapView";
import { CalibrationView } from "./overlay/CalibrationView";
import { ErrorBanner } from "./overlay/ErrorBanner";
import { HudView } from "./overlay/HudView";
import { StartScreenView } from "./overlay/StartScreenView";

export interface OverlayActions {
  readonly targets: TargetPicker;
  readonly start: () => void;
  readonly dismissNotices: () => void;
  readonly completeCalibration: () => void;
}

export function mountOverlays(
  root: HTMLElement,
  store: AppStateStore,
  actions: OverlayActions,
): void {
  new HudView(root, store).show();
  new MiniMapView(root, store, actions.targets).show();
  new CalibrationView(root, store, actions.completeCalibration).show();
  new ErrorBanner(root, store, actions.dismissNotices).show();
  new StartScreenView(root, store, actions.start).show();
}
