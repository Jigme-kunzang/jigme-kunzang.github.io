import { accuracyFromSensor, UNKNOWN_ACCURACY } from "../../domain/angles/HeadingAccuracy";
import { headingFromAlpha } from "../../domain/orientation/screenCorrection";
import type {
  OrientationReading,
  OrientationSensor,
  ReadingListener,
} from "../../ports/OrientationSensor";
import { SensorPermissionDeniedError } from "../../shared/errors/SensorPermissionDeniedError";
import { SensorUnavailableError } from "../../shared/errors/SensorUnavailableError";

interface IosOrientationEvent extends DeviceOrientationEvent {
  readonly webkitCompassHeading?: number;
  readonly webkitCompassAccuracy?: number;
}

interface IosPermissionApi {
  readonly requestPermission: () => Promise<PermissionState>;
}

function requiresPermissionRequest(api: object): api is IosPermissionApi {
  return "requestPermission" in api && typeof api.requestPermission === "function";
}

function currentScreenAngle(): number {
  return window.screen.orientation?.angle ?? 0;
}

function tiltOf(event: DeviceOrientationEvent): Pick<OrientationReading, "beta" | "gamma"> {
  return { beta: event.beta ?? 90, gamma: event.gamma ?? 0 };
}

export class DeviceOrientationSensor implements OrientationSensor {
  private readonly listeners: ReadingListener[] = [];
  private readonly firstReadingWaiters: (() => void)[] = [];
  private readonly handleAbsoluteEvent = (event: DeviceOrientationEvent) => this.readAndroid(event);
  private readonly handleIosEvent = (event: IosOrientationEvent) => this.readIos(event);
  private relativeOrientationSeen = false;

  constructor(private readonly firstReadingTimeoutMs: number) {}

  async start(): Promise<void> {
    await this.requestIosPermission();
    window.addEventListener("deviceorientationabsolute", this.handleAbsoluteEvent);
    window.addEventListener("deviceorientation", this.handleIosEvent);
    await this.waitForFirstReading();
  }

  stop(): void {
    window.removeEventListener("deviceorientationabsolute", this.handleAbsoluteEvent);
    window.removeEventListener("deviceorientation", this.handleIosEvent);
  }

  onReading(listener: ReadingListener): void {
    this.listeners.push(listener);
  }

  private async requestIosPermission(): Promise<void> {
    if (typeof DeviceOrientationEvent === "undefined") throw new SensorUnavailableError();
    if (!requiresPermissionRequest(DeviceOrientationEvent)) return;
    const permission = await DeviceOrientationEvent.requestPermission().catch(() => "denied");
    if (permission !== "granted") throw new SensorPermissionDeniedError();
  }

  private waitForFirstReading(): Promise<void> {
    return new Promise((resolve, reject) => {
      const timeoutId = window.setTimeout(() => {
        this.stop();
        reject(this.unavailableError());
      }, this.firstReadingTimeoutMs);
      this.firstReadingWaiters.push(() => {
        window.clearTimeout(timeoutId);
        resolve();
      });
    });
  }

  private unavailableError(): SensorUnavailableError {
    return this.relativeOrientationSeen
      ? SensorUnavailableError.relativeOrientationOnly()
      : new SensorUnavailableError();
  }

  private readAndroid(event: DeviceOrientationEvent): void {
    if (event.alpha === null) return;
    const compassHeading = headingFromAlpha(event.alpha);
    this.emit({ compassHeading, accuracy: UNKNOWN_ACCURACY, ...tiltOf(event) });
  }

  private readIos(event: IosOrientationEvent): void {
    if (event.webkitCompassHeading === undefined) {
      this.relativeOrientationSeen ||= event.alpha !== null;
      return;
    }
    const accuracy = accuracyFromSensor(event.webkitCompassAccuracy ?? -1);
    this.emit({ compassHeading: event.webkitCompassHeading, accuracy, ...tiltOf(event) });
  }

  private emit(reading: Omit<OrientationReading, "screenAngle">): void {
    const fullReading = { ...reading, screenAngle: currentScreenAngle() };
    this.listeners.forEach((listener) => listener(fullReading));
    this.firstReadingWaiters.splice(0).forEach((resolveFirstReading) => resolveFirstReading());
  }
}
