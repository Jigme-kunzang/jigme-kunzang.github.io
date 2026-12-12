import { OfflineModeUnavailableError } from "../../shared/errors/OfflineModeUnavailableError";

export async function registerServiceWorker(): Promise<void> {
  if (!("serviceWorker" in navigator)) return;
  try {
    await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`);
  } catch (error) {
    throw new OfflineModeUnavailableError(error);
  }
}
