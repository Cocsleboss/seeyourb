// Push notifications of the web app: an FCM token of this browser, stored next to the phones'
// ones (device_tokens), so that the `dispatch` Edge Function serves both. public/sw.js shows them.
// On iPhone / iPad they only exist once the app is on the home screen (iOS 16.4+).
import { api } from "@/lib/data/api";
import { firebaseConfig, firebaseVapidKey, pushConfigured } from "@/lib/config";

/** "off": allowed by the browser, but switched off by the user on this device. */
export type PushState = "unsupported" | "needsInstall" | "default" | "granted" | "denied" | "off";

const TOKEN_KEY = "seeu.pushToken";
const OFF_KEY = "seeu.pushOff";

export const isStandalone = (): boolean =>
  window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;

export const isIos = (): boolean =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

export function pushState(): PushState {
  if (!pushConfigured) return "unsupported";
  if (!("serviceWorker" in navigator && "PushManager" in window && "Notification" in window)) {
    return isIos() && !isStandalone() ? "needsInstall" : "unsupported";
  }
  if (Notification.permission === "granted" && localStorage.getItem(OFF_KEY)) return "off";
  return Notification.permission;
}

async function currentToken(): Promise<string> {
  const [{ getApps, initializeApp }, { getMessaging, getToken }] = await Promise.all([
    import("firebase/app"),
    import("firebase/messaging"),
  ]);
  const app = getApps()[0] ?? initializeApp(firebaseConfig);
  return getToken(getMessaging(app), {
    vapidKey: firebaseVapidKey,
    serviceWorkerRegistration: await navigator.serviceWorker.ready,
  });
}

/** Registers this browser if notifications are already allowed (at each start: tokens change). */
export async function syncPush(): Promise<void> {
  if (pushState() !== "granted") return;
  const token = await currentToken();
  await api.registerDevice(token);
  localStorage.setItem(TOKEN_KEY, token);
}

/** Asks for the permission (call it from a tap), then registers this browser. */
export async function enablePush(): Promise<PushState> {
  localStorage.removeItem(OFF_KEY);
  if (pushState() === "default") await Notification.requestPermission();
  await syncPush();
  return pushState();
}

/** The user switches notifications off on this device (stays off until enablePush). */
export async function disablePush(): Promise<PushState> {
  await forgetDevice();
  localStorage.setItem(OFF_KEY, "1");
  return pushState();
}

/** Before signing out: this browser no longer receives the account's notifications. */
export async function forgetDevice(): Promise<void> {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return;
  await api.unregisterDevice(token);
  localStorage.removeItem(TOKEN_KEY);
}
