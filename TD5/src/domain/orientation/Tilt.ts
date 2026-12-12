import { shortestAngularDifference, toDegrees, toRadians } from "../angles/angleMath";

export interface Tilt {
  readonly pitchDegrees: number;
  readonly rollDegrees: number;
}

export interface DeviceTiltAngles {
  readonly beta: number;
  readonly gamma: number;
  readonly screenAngle: number;
}

/**
 * Pitch and roll of the rear camera, from the W3C rotation matrix (Z-X'-Y'' Euler angles).
 * The vertical components of the view direction and of the screen axes do not depend on alpha.
 */
export function tiltFromDeviceAngles(angles: DeviceTiltAngles): Tilt {
  const beta = toRadians(angles.beta);
  const gamma = toRadians(angles.gamma);
  const viewDirectionVertical = -Math.cos(beta) * Math.cos(gamma);
  const screenRightVertical = -Math.sin(gamma) * Math.cos(beta);
  const screenUpVertical = Math.sin(beta);
  const deviceRoll = toDegrees(Math.atan2(screenRightVertical, screenUpVertical));
  return {
    pitchDegrees: toDegrees(Math.asin(viewDirectionVertical)),
    rollDegrees: shortestAngularDifference(angles.screenAngle, deviceRoll),
  };
}
