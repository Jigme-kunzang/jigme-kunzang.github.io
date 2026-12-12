/**
 * Live camera feed shown behind the 3D compass and analysed by the AI models.
 *
 * @example
 * await camera.start(); // asks for permission, then plays the rear camera
 */
export interface CameraSource {
  /**
   * Opens the rear camera and starts playing it.
   * @throws CameraUnavailableError when access is refused or no camera exists.
   */
  start(): Promise<void>;
  /** Stops every media track and releases the camera. */
  stop(): void;
}
