import { createElement } from "../dom";

export function createCameraFeed(container: HTMLElement): HTMLVideoElement {
  const video = createElement("video", "camera-feed");
  video.muted = true;
  video.autoplay = true;
  video.playsInline = true;
  video.setAttribute("playsinline", "");
  container.append(video);
  return video;
}
