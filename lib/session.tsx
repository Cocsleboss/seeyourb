"use client";

import type { Session } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { api, browserTimezone } from "@/lib/data/api";
import type { Profile } from "@/lib/domain/models";
import { errorMessage, isBannedError, onAccountBanned } from "@/lib/errors";
import { currentLanguage } from "@/lib/i18n";
import { forgetDevice, syncPush } from "@/lib/push";
import { createClient } from "@/lib/supabase/client";

export type SessionUser = { id: string; email: string | null; createdAt: string };

interface SessionContextValue {
  session: Session | null;
  user: SessionUser | null;
  profile: Profile | null;
  setProfile: (profile: Profile | null) => void;
  loading: boolean;
  profileError: string | null;
  banned: boolean;
  needsUsername: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [reportedBanned, setReportedBanned] = useState(false);
  const loadedUser = useRef<string | null>(null);
  const requestedUser = useRef<string | null>(null);
  const pushSyncedUser = useRef<string | null>(null);
  const request = useRef(0);

  const loadProfile = useCallback(async (userId: string) => {
    const sequence = ++request.current;
    setLoading(true);
    setProfileError(null);
    try {
      const result = await api.ensureProfile(browserTimezone(), currentLanguage());
      if (request.current !== sequence) return;
      setProfile(result);
      loadedUser.current = userId;
      setReportedBanned(result.bannedAt !== null);
      if (pushSyncedUser.current !== userId) {
        pushSyncedUser.current = userId;
        void syncPush().catch(() => undefined);
      }
    } catch (error) {
      if (request.current !== sequence) return;
      if (isBannedError(error)) setReportedBanned(true);
      setProfileError(errorMessage(error));
    } finally {
      if (request.current === sequence) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    const updateSession = (next: Session | null) => {
      if (!active) return;
      const id = next?.user.id ?? null;
      setSession(next);
      if (!next) {
        request.current += 1;
        loadedUser.current = null;
        requestedUser.current = null;
        pushSyncedUser.current = null;
        setProfile(null);
        setProfileError(null);
        setReportedBanned(false);
        setLoading(false);
        return;
      }
      if (id && requestedUser.current !== id) {
        requestedUser.current = id;
        if (loadedUser.current !== id) {
          setProfile(null);
          setProfileError(null);
          setReportedBanned(false);
        }
        setLoading(true);
        queueMicrotask(() => {
          if (active) void loadProfile(id);
        });
      } else if (loadedUser.current === id) {
        setLoading(false);
      }
    };

    const { data } = supabase.auth.onAuthStateChange((_event, next) => updateSession(next));
    void supabase.auth.getSession().then(({ data: result, error }) => {
      if (!active) return;
      if (error) {
        setProfileError(errorMessage(error));
        setLoading(false);
        return;
      }
      updateSession(result.session);
    }).catch((error: unknown) => {
      if (active) {
        setProfileError(errorMessage(error));
        setLoading(false);
      }
    });
    const unsubscribe = onAccountBanned(() => setReportedBanned(true));
    return () => {
      active = false;
      data.subscription.unsubscribe();
      unsubscribe();
      request.current += 1;
    };
  }, [loadProfile]);

  useEffect(() => {
    if (!session || !profile || profile.bannedAt || reportedBanned) return;
    let timer: number | undefined;
    const touch = () => {
      void api.touchSession().catch((error: unknown) => {
        if (isBannedError(error)) setReportedBanned(true);
      });
    };
    const start = () => {
      if (document.visibilityState !== "visible") return;
      touch();
      if (timer !== undefined) window.clearInterval(timer);
      timer = window.setInterval(touch, 4 * 60 * 1000);
    };
    const stop = () => {
      if (timer !== undefined) window.clearInterval(timer);
      timer = undefined;
    };
    const onVisibilityChange = () => document.visibilityState === "visible" ? start() : stop();
    start();
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("focus", start);
    window.addEventListener("blur", stop);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("focus", start);
      window.removeEventListener("blur", stop);
    };
  }, [session, profile, reportedBanned]);

  const refresh = useCallback(async () => {
    if (!session) return;
    await loadProfile(session.user.id);
  }, [loadProfile, session]);

  const signOut = useCallback(async () => {
    try {
      await forgetDevice();
    } catch {
      // Push cleanup must not prevent signing out.
    }
    await api.signOut();
    queryClient.clear();
  }, [queryClient]);

  const user = session
    ? { id: session.user.id, email: session.user.email ?? null, createdAt: session.user.created_at }
    : null;
  const value = useMemo<SessionContextValue>(() => ({
    session,
    user,
    profile,
    setProfile,
    loading,
    profileError,
    banned: reportedBanned || Boolean(profile?.bannedAt),
    needsUsername: Boolean(profile && !profile.username),
    refresh,
    signOut,
  }), [session, user, profile, loading, profileError, reportedBanned, refresh, signOut]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const context = useContext(SessionContext);
  if (!context) throw new Error("useSession must be used within SessionProvider");
  return context;
}
