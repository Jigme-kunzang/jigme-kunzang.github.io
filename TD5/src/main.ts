import "./presentation/styles/app.css";
import { AppStateStore } from "./application/AppStateStore";
import { type AppCommands, createAppCommands } from "./application/commands/appCommands";
import type { Command } from "./application/commands/Command";
import { CompassApp } from "./application/CompassApp";
import { DetectionService } from "./application/DetectionService";
import { GestureCommandService } from "./application/GestureCommandService";
import { HeadingService } from "./application/HeadingService";
import { NavigationService } from "./application/NavigationService";
import { reportError } from "./application/reportError";
import { type TargetSetter, VoiceCommandService } from "./application/VoiceCommandService";
import { APP_CONFIG } from "./config/appConfig";
import { CircularLowPassFilter } from "./domain/filters/CircularLowPassFilter";
import { GeoPosition } from "./domain/geo/GeoPosition";
import type { Gesture } from "./domain/gestures/Gesture";
import { GestureClassifier } from "./domain/gestures/GestureClassifier";
import { GestureStabilizer } from "./domain/gestures/GestureStabilizer";
import type { VoiceAction } from "./domain/voice/parseVoiceCommand";
import { CocoSsdObjectDetector } from "./infrastructure/ai/CocoSsdObjectDetector";
import { Ml5HandLandmarkSource } from "./infrastructure/ai/Ml5HandLandmarkSource";
import { MediaDeviceCamera } from "./infrastructure/camera/MediaDeviceCamera";
import { BrowserPositionProvider } from "./infrastructure/geo/BrowserPositionProvider";
import { WmmDeclinationProvider } from "./infrastructure/geo/WmmDeclinationProvider";
import { registerServiceWorker } from "./infrastructure/pwa/registerServiceWorker";
import { DeviceOrientationSensor } from "./infrastructure/sensors/DeviceOrientationSensor";
import {
  INITIAL_SIMULATED_ORIENTATION,
  SimulatedOrientationSensor,
} from "./infrastructure/sensors/SimulatedOrientationSensor";
import { IntervalScheduler } from "./infrastructure/time/IntervalScheduler";
import { SpeechSynthesisOutput } from "./infrastructure/voice/SpeechSynthesisOutput";
import { WebSpeechRecognizer } from "./infrastructure/voice/WebSpeechRecognizer";
import type { OrientationSensor } from "./ports/OrientationSensor";
import { mountOverlays } from "./presentation/mountOverlays";
import { createCameraFeed } from "./presentation/overlay/cameraFeed";
import { SimulationPanelView } from "./presentation/overlay/SimulationPanelView";
import { VoiceButtonView } from "./presentation/overlay/VoiceButtonView";
import { CompassScene } from "./presentation/three/CompassScene";
import { DetectionLabelLayer } from "./presentation/three/DetectionLabelLayer";
import { TargetArrowMesh } from "./presentation/three/TargetArrowMesh";
import { InsecureContextError } from "./shared/errors/InsecureContextError";

interface Services {
  readonly app: CompassApp;
  readonly heading: HeadingService;
  readonly navigation: NavigationService;
  readonly voice: VoiceCommandService;
}

function shouldSimulate(): boolean {
  const requested = new URLSearchParams(window.location.search).has("simulate");
  const noSensorApi = typeof DeviceOrientationEvent === "undefined";
  const desktop = !window.matchMedia("(pointer: coarse)").matches;
  return requested || noSensorApi || desktop;
}

function createSimulatedSensor(root: HTMLElement): SimulatedOrientationSensor {
  const sensor = new SimulatedOrientationSensor(APP_CONFIG.simulatedSensorIntervalMs);
  const panel = new SimulationPanelView(root, INITIAL_SIMULATED_ORIENTATION, (values) =>
    sensor.simulate(values),
  );
  panel.show();
  return sensor;
}

function createOrientationSensor(root: HTMLElement): OrientationSensor {
  return shouldSimulate()
    ? createSimulatedSensor(root)
    : new DeviceOrientationSensor(APP_CONFIG.sensorFirstReadingTimeoutMs);
}

function createHeadingService(root: HTMLElement, store: AppStateStore): HeadingService {
  return new HeadingService({
    sensor: createOrientationSensor(root),
    store,
    filter: new CircularLowPassFilter({ smoothing: APP_CONFIG.headingSmoothing }),
    declination: new WmmDeclinationProvider(),
    calibrationThresholdDegrees: APP_CONFIG.calibrationThresholdDegrees,
  });
}

function createDetectionService(video: HTMLVideoElement, store: AppStateStore): DetectionService {
  return new DetectionService({
    detector: new CocoSsdObjectDetector(video),
    store,
    scheduler: new IntervalScheduler(),
    settings: {
      ...APP_CONFIG.detection,
      cameraLongSideFovDegrees: APP_CONFIG.cameraLongSideFovDegrees,
    },
  });
}

function createGestureService(
  video: HTMLVideoElement,
  store: AppStateStore,
  commands: AppCommands,
) {
  const { intervalMs, requiredFrames } = APP_CONFIG.gestures;
  return new GestureCommandService({
    source: new Ml5HandLandmarkSource(video),
    classifier: new GestureClassifier(),
    stabilizer: new GestureStabilizer({ requiredFrames }),
    commands: new Map<Gesture, Command>([
      ["open-hand", commands.togglePause],
      ["fist", commands.lockAhead],
      ["index-up", commands.recalibrate],
    ]),
    scheduler: new IntervalScheduler(),
    store,
    intervalMs,
  });
}

function createVoiceService(store: AppStateStore, navigation: TargetSetter, commands: AppCommands) {
  return new VoiceCommandService({
    recognizer: new WebSpeechRecognizer(APP_CONFIG.voiceListenTimeoutMs),
    speech: new SpeechSynthesisOutput(),
    store,
    navigation,
    commands: new Map<VoiceAction, Command>([
      ["toggle-pause", commands.togglePause],
      ["lock-ahead", commands.lockAhead],
      ["recalibrate", commands.recalibrate],
      ["clear-target", commands.clearTarget],
    ]),
    places: APP_CONFIG.namedPlaces.map(({ name, latitude, longitude }) => ({
      name,
      position: GeoPosition.of(latitude, longitude),
    })),
  });
}

function createServices(root: HTMLElement, store: AppStateStore): Services {
  const heading = createHeadingService(root, store);
  const video = createCameraFeed(root);
  const navigation = new NavigationService(new BrowserPositionProvider(), store);
  const commands = createAppCommands({ store, heading, navigation });
  const optional = [
    new MediaDeviceCamera(video),
    navigation,
    createDetectionService(video, store),
    createGestureService(video, store, commands),
  ];
  const app = new CompassApp({ store, essential: heading, optional });
  const voice = createVoiceService(store, navigation, commands);
  return { app, heading, navigation, voice };
}

function startScene(root: HTMLElement, store: AppStateStore): void {
  const verticalFovDegrees = APP_CONFIG.cameraLongSideFovDegrees;
  const layers = [new TargetArrowMesh(), new DetectionLabelLayer()];
  try {
    new CompassScene({ container: root, store, verticalFovDegrees, layers }).start();
  } catch (error) {
    reportError(store, error);
  }
}

function showViews(root: HTMLElement, store: AppStateStore, services: Services): void {
  const { app, heading, navigation, voice } = services;
  startScene(root, store);
  if (WebSpeechRecognizer.isSupported()) {
    new VoiceButtonView(root, store, () => void voice.listen()).show();
  }
  mountOverlays(root, store, {
    targets: navigation,
    start: () => void app.start(),
    dismissNotices: () => app.dismissNotices(),
    completeCalibration: () => heading.completeCalibration(),
  });
}

function reportUnexpectedErrors(store: AppStateStore): void {
  if (!window.isSecureContext) reportError(store, new InsecureContextError());
  window.addEventListener("unhandledrejection", (event) => reportError(store, event.reason));
  window.addEventListener("error", (event) => {
    if (event.error instanceof Error) reportError(store, event.error);
  });
}

function enableOfflineMode(store: AppStateStore): void {
  if (import.meta.env.PROD) registerServiceWorker().catch((error) => reportError(store, error));
}

const root = document.body;
const store = new AppStateStore();
showViews(root, store, createServices(root, store));
reportUnexpectedErrors(store);
enableOfflineMode(store);
