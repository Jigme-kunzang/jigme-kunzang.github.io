import type { CameraSource } from "../../ports/CameraSource";
import { CameraUnavailableError } from "../../shared/errors/CameraUnavailableError";

const REAR_CAMERA_CONSTRAINTS: MediaStreamConstraints = {
  video: { facingMode: "environment" },
  audio: false,
};

function toCameraError(error: unknown): CameraUnavailableError {
  const denied = error instanceof DOMException && error.name === "NotAllowedError";
  return denied ? CameraUnavailableError.permissionDenied() : CameraUnavailableError.notFound();
}

export class MediaDeviceCamera implements CameraSource {
  private tracks: MediaStreamTrack[] = [];

  constructor(private readonly video: HTMLVideoElement) {}

  async start(): Promise<void> {
    this.stop();
    const stream = await this.openRearCamera();
    this.tracks = stream.getTracks();
    this.video.srcObject = stream;
    await this.video.play();
  }

  stop(): void {
    this.tracks.forEach((track) => track.stop());
    this.tracks = [];
    this.video.srcObject = null;
  }

  private async openRearCamera(): Promise<MediaStream> {
    try {
      return await navigator.mediaDevices.getUserMedia(REAR_CAMERA_CONSTRAINTS);
    } catch (error) {
      throw toCameraError(error);
    }
  }
}
