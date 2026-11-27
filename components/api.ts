import type { Match, PublicProfile, SwipeDirection, SwipeResult } from "@/lib/types";

async function json<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error((data as { error?: string }).error ?? `Request failed (${res.status})`) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return data as T;
}

export const api = {
  feed: () => fetch("/feed", { cache: "no-store" }).then((r) => json<{ profiles: PublicProfile[] }>(r)),
  matches: () => fetch("/matches", { cache: "no-store" }).then((r) => json<{ matches: Match[] }>(r)),
  swipe: (profileId: string, direction: SwipeDirection) =>
    fetch("/swipe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId, direction }),
    }).then((r) => json<SwipeResult>(r)),
  reset: () => fetch("/api/reset", { method: "POST" }).then((r) => json<{ ok: true }>(r)),
};
