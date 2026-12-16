import { config } from "@/lib/config";

export function profileLink(username: string): string {
  return `${config.websiteUrl}/@${encodeURIComponent(username)}`;
}

export function eventLink(eventId: string): string {
  return `${config.websiteUrl}/e/${eventId}`;
}

export function eventInviteLink(token: string): string {
  return `${config.websiteUrl}/j/${token}`;
}

export type LinkKind = "profile" | "event" | "eventInvite" | "friendSearch";

export interface LinkTarget {
  kind: LinkKind;
  value: string;
  location: string;
}

const usernamePattern = /^@?[a-z0-9][a-z0-9_.]{2,19}$/;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const tokenPattern = /^[A-Za-z0-9_-]{32,64}$/;

function makeTarget(kind: LinkKind, value: string): LinkTarget {
  switch (kind) {
    case "profile": return { kind, value, location: `/u/${encodeURIComponent(value)}` };
    case "event": return { kind, value, location: `/event/${value}` };
    case "eventInvite": return { kind, value, location: `/j/${value}` };
    case "friendSearch": return { kind, value, location: `/friends?q=${encodeURIComponent(value)}` };
  }
}

export function parseLinkTarget(input: string | URL): LinkTarget | null {
  let url: URL;
  try {
    url = input instanceof URL ? input : new URL(input, config.websiteUrl);
  } catch {
    return null;
  }
  let segments: string[];
  try {
    segments = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  } catch {
    return null;
  }
  if (segments.length === 1 && segments[0].startsWith("@")) {
    const username = segments[0].toLowerCase();
    return usernamePattern.test(username) ? makeTarget("profile", username.slice(1)) : null;
  }
  if (segments.length === 2 && segments[0] === "j" && tokenPattern.test(segments[1])) return makeTarget("eventInvite", segments[1]);
  if (segments.length === 2 && segments[0] === "u") {
    const username = segments[1].toLowerCase();
    return usernamePattern.test(username) ? makeTarget("profile", username.replace("@", "")) : null;
  }
  if (segments.length === 2 && (segments[0] === "e" || segments[0] === "event")) {
    const id = segments[1].toLowerCase();
    return uuidPattern.test(id) ? makeTarget("event", id) : null;
  }
  if (segments.length === 1 && segments[0] === "friends") {
    const query = url.searchParams.get("q")?.trim().toLowerCase() ?? "";
    return usernamePattern.test(query) ? makeTarget("friendSearch", query.replace("@", "")) : null;
  }
  return null;
}

export const PendingLink = {
  maxAgeMs: 2 * 24 * 60 * 60 * 1000,
  current: null as LinkTarget | null,

  async load(): Promise<void> {
    try {
      const location = localStorage.getItem("pending_link");
      const savedAt = Date.parse(localStorage.getItem("pending_link_at") ?? "");
      if (!location || Number.isNaN(savedAt) || Date.now() - savedAt > this.maxAgeMs) {
        this.clearStored();
        return;
      }
      this.current = parseLinkTarget(location);
    } catch {
      this.current = null;
    }
  },

  save(target: LinkTarget): void {
    this.current = target;
    try {
      localStorage.setItem("pending_link", target.location);
      localStorage.setItem("pending_link_at", new Date().toISOString());
    } catch {
      // Keep the destination in memory when storage is unavailable.
    }
  },

  take(): LinkTarget | null {
    const target = this.current;
    if (!target) return null;
    this.current = null;
    this.clearStored();
    return target;
  },

  clearStored(): void {
    try {
      localStorage.removeItem("pending_link");
      localStorage.removeItem("pending_link_at");
    } catch {
      // Storage is optional; the in-memory destination remains authoritative.
    }
  },
};
