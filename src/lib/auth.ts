"use client";

import { useEffect, useState } from "react";
import { configureAmplify } from "./amplify";

/**
 * Dev-only preview: skips sign-in so screens can be screenshotted against the mock.
 * Never active in a production build.
 */
export const PREVIEW = process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_UI_PREVIEW === "1";

export type AuthUser = { email: string | null } | null;

/** undefined while checking, null when signed out. */
export function useAuthUser() {
  const [user, setUser] = useState<AuthUser | undefined>(PREVIEW ? { email: "priya@example.com" } : undefined);

  useEffect(() => {
    if (PREVIEW) return;
    configureAmplify();
    let alive = true;
    let stop: (() => void) | undefined;

    const check = async () => {
      const { fetchUserAttributes, getCurrentUser } = await import("aws-amplify/auth");
      try {
        await getCurrentUser();
        const attrs = await fetchUserAttributes().catch(() => ({}) as Record<string, string | undefined>);
        if (alive) setUser({ email: attrs.email ?? null });
      } catch {
        if (alive) setUser(null);
      }
    };

    void check();
    void import("aws-amplify/utils").then(({ Hub }) => {
      if (!alive) return;
      stop = Hub.listen("auth", ({ payload }) => {
        if (payload.event === "signedIn" || payload.event === "signedOut" || payload.event === "tokenRefresh_failure") void check();
      });
    });
    return () => {
      alive = false;
      stop?.();
    };
  }, []);

  return user;
}

export async function signOutUser() {
  if (PREVIEW) return;
  configureAmplify();
  const { signOut } = await import("aws-amplify/auth");
  await signOut();
}
