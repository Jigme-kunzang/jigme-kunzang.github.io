import { GeoPosition } from "../../domain/geo/GeoPosition";
import type { PositionListener, PositionProvider } from "../../ports/PositionProvider";
import { PositionUnavailableError } from "../../shared/errors/PositionUnavailableError";

const WATCH_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  maximumAge: 5_000,
  timeout: 20_000,
};

function toPositionError(error: GeolocationPositionError): PositionUnavailableError {
  return error.code === error.PERMISSION_DENIED
    ? PositionUnavailableError.permissionDenied()
    : PositionUnavailableError.unavailable();
}

export class BrowserPositionProvider implements PositionProvider {
  private readonly listeners: PositionListener[] = [];
  private watchIds: number[] = [];

  start(): Promise<void> {
    this.stop();
    if (!("geolocation" in navigator))
      return Promise.reject(PositionUnavailableError.unavailable());
    return new Promise((resolve, reject) => {
      const watchId = navigator.geolocation.watchPosition(
        (fix) => {
          this.emit(fix);
          resolve();
        },
        (error) => reject(toPositionError(error)),
        WATCH_OPTIONS,
      );
      this.watchIds = [watchId];
    });
  }

  stop(): void {
    this.watchIds.forEach((watchId) => navigator.geolocation.clearWatch(watchId));
    this.watchIds = [];
  }

  onPosition(listener: PositionListener): void {
    this.listeners.push(listener);
  }

  private emit(fix: GeolocationPosition): void {
    const position = GeoPosition.of(fix.coords.latitude, fix.coords.longitude);
    this.listeners.forEach((listener) => listener(position));
  }
}
