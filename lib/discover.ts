import type { DbState, Match, PublicProfile, SwipeDirection, SwipeResult } from "./types";
import type { Store } from "./store";

export interface DiscoverDeps {
  store: Store;
  profiles: readonly PublicProfile[];
  /** Server-only: ids of profiles that already liked the user. */
  inboundLikes: ReadonlySet<string>;
  now?: () => Date;
}

export class DiscoverError extends Error {
  constructor(public status: 400 | 404 | 409, message: string) {
    super(message);
  }
}

/**
 * Feed order is a fixed shuffle based only on the profile id. It must NOT
 * depend on who liked the user, otherwise "people who liked you show up
 * first" would quietly leak likes.
 */
function orderKey(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Copy only the public fields, so nothing private can ride along by accident. */
export function toPublic(p: PublicProfile): PublicProfile {
  return {
    id: p.id,
    name: p.name,
    age: p.age,
    photo: p.photo,
    bio: p.bio,
    place: p.place,
    interests: [...p.interests],
  };
}

export async function getFeed(deps: DiscoverDeps): Promise<PublicProfile[]> {
  const state = await deps.store.read();
  return deps.profiles
    .filter((p) => !(p.id in state.swipes))
    .sort((a, b) => orderKey(a.id) - orderKey(b.id))
    .map(toPublic);
}

export function parseSwipeBody(body: unknown): { profileId: string; direction: SwipeDirection } {
  if (!body || typeof body !== "object") throw new DiscoverError(400, "Body must be a JSON object");
  const { profileId, direction } = body as Record<string, unknown>;
  if (typeof profileId !== "string" || profileId.length === 0)
    throw new DiscoverError(400, "profileId is required");
  if (direction !== "like" && direction !== "pass")
    throw new DiscoverError(400, 'direction must be "like" or "pass"');
  return { profileId, direction };
}

export async function recordSwipe(
  deps: DiscoverDeps,
  profileId: string,
  direction: SwipeDirection,
): Promise<SwipeResult> {
  const profile = deps.profiles.find((p) => p.id === profileId);
  if (!profile) throw new DiscoverError(404, "Profile not found");
  const now = (deps.now ?? (() => new Date()))().toISOString();

  return deps.store.update<SwipeResult>((state: DbState) => {
    if (profileId in state.swipes) throw new DiscoverError(409, "Already swiped on this profile");
    state.swipes[profileId] = { direction, at: now };

    // A match needs both sides to like. A pass, or a like that isn't returned,
    // gets the exact same answer, so the client learns nothing extra.
    if (direction === "like" && deps.inboundLikes.has(profileId)) {
      state.matches.push({ profileId, matchedAt: now });
      return { state, result: { matched: true, match: { profile: toPublic(profile), matchedAt: now } } };
    }
    return { state, result: { matched: false } };
  });
}

export async function getMatches(deps: DiscoverDeps): Promise<Match[]> {
  const state = await deps.store.read();
  const byId = new Map(deps.profiles.map((p) => [p.id, p]));
  return state.matches
    .filter((m) => byId.has(m.profileId))
    .sort((a, b) => b.matchedAt.localeCompare(a.matchedAt))
    .map((m) => ({ profile: toPublic(byId.get(m.profileId)!), matchedAt: m.matchedAt }));
}

export async function resetDemo(deps: DiscoverDeps): Promise<void> {
  await deps.store.update(() => ({ state: { swipes: {}, matches: [] }, result: undefined }));
}
