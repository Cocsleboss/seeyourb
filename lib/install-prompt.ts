"use client";

export interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let promptEvent: InstallPromptEvent | null = null;
let listening = false;
const listeners = new Set<(available: boolean) => void>();

export function startInstallPromptListener(): void {
  if (typeof window === "undefined" || listening) return;
  listening = true;
  window.addEventListener("beforeinstallprompt", (event: Event) => {
    event.preventDefault();
    promptEvent = event as InstallPromptEvent;
    listeners.forEach((listener) => listener(true));
  });
}

export function subscribeInstallPrompt(listener: (available: boolean) => void): () => void {
  listeners.add(listener);
  listener(promptEvent !== null);
  return () => listeners.delete(listener);
}

export async function requestInstall(): Promise<"accepted" | "dismissed" | null> {
  if (!promptEvent) return null;
  const event = promptEvent;
  promptEvent = null;
  listeners.forEach((listener) => listener(false));
  await event.prompt();
  return (await event.userChoice).outcome;
}
