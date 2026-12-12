import { Heading } from "../domain/angles/Heading";
import {
  type CalibrationStatus,
  nextCalibrationStatus,
} from "../domain/calibration/calibrationStatus";
import type { CircularLowPassFilter } from "../domain/filters/CircularLowPassFilter";
import { compensateScreenAngle } from "../domain/orientation/screenCorrection";
import { tiltFromDeviceAngles } from "../domain/orientation/Tilt";
import type { DeclinationProvider } from "../ports/DeclinationProvider";
import type { OrientationReading, OrientationSensor } from "../ports/OrientationSensor";
import type { AppStateStore } from "./AppStateStore";
import type { Startable } from "./Startable";

export interface HeadingServiceDeps {
  readonly sensor: OrientationSensor;
  readonly store: AppStateStore;
  readonly filter: CircularLowPassFilter;
  readonly declination: DeclinationProvider;
  readonly calibrationThresholdDegrees: number;
}

export class HeadingService implements Startable {
  constructor(private readonly deps: HeadingServiceDeps) {
    deps.sensor.onReading((reading) => this.update(reading));
  }

  start(): Promise<void> {
    return this.deps.sensor.start();
  }

  stop(): void {
    this.deps.sensor.stop();
  }

  update(reading: OrientationReading): void {
    const { filter, store } = this.deps;
    if (store.getState().paused) return;
    filter.push(compensateScreenAngle(reading.compassHeading, reading.screenAngle));
    const heading = this.towardTrueNorth(Heading.magnetic(filter.value(), reading.accuracy));
    store.update({
      heading: { status: "ready", heading, tilt: tiltFromDeviceAngles(reading) },
      calibration: this.calibrationAfter(reading),
    });
  }

  recalibrate(): void {
    this.deps.filter.reset();
    this.deps.store.update({ calibration: "requested" });
  }

  completeCalibration(): void {
    this.deps.store.update({ calibration: "dismissed" });
  }

  private calibrationAfter({ accuracy }: OrientationReading): CalibrationStatus {
    const { store, calibrationThresholdDegrees } = this.deps;
    return nextCalibrationStatus(
      store.getState().calibration,
      accuracy,
      calibrationThresholdDegrees,
    );
  }

  private towardTrueNorth(magnetic: Heading): Heading {
    const { position } = this.deps.store.getState();
    if (position.status !== "ready") return magnetic;
    return magnetic.toTrueNorth(this.deps.declination.declinationAt(position.position));
  }
}
