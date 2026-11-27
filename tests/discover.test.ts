import { describe, expect, it } from "vitest";
import { PROFILES } from "@/data/profiles";
import { INBOUND_LIKES } from "@/data/inbound-likes";
import { DiscoverError, getFeed, getMatches, parseSwipeBody, recordSwipe, resetDemo, type DiscoverDeps } from "@/lib/discover";
import { createMemoryStore } from "@/lib/store";

const liker = [...INBOUND_LIKES][0];
const nonLiker = PROFILES.find((p) => !INBOUND_LIKES.has(p.id))!.id;

function setup(): DiscoverDeps {
  let t = Date.parse("2026-11-28T10:00:00Z");
  return { store: createMemoryStore(), profiles: PROFILES, inboundLikes: INBOUND_LIKES, now: () => new Date((t += 1000)) };
}

describe("seed data", () => {
  it("has at least 30 complete profiles with unique ids", () => {
    expect(PROFILES.length).toBeGreaterThanOrEqual(30);
    expect(new Set(PROFILES.map((p) => p.id)).size).toBe(PROFILES.length);
    for (const p of PROFILES) {
      expect(p.name && p.photo && p.bio && p.place).toBeTruthy();
      expect(p.age).toBeGreaterThanOrEqual(18);
      expect(p.interests.length).toBeGreaterThan(0);
    }
  });

  it("has some profiles that already liked the user, all of them real profiles", () => {
    expect(INBOUND_LIKES.size).toBeGreaterThan(0);
    for (const id of INBOUND_LIKES) expect(PROFILES.some((p) => p.id === id)).toBe(true);
  });
});

describe("GET /feed logic", () => {
  it("returns every profile at the start", async () => {
    expect(await getFeed(setup())).toHaveLength(PROFILES.length);
  });

  it("never returns a profile that was swiped on, liked or passed", async () => {
    const d = setup();
    await recordSwipe(d, liker, "like");
    await recordSwipe(d, nonLiker, "pass");
    const ids = (await getFeed(d)).map((p) => p.id);
    expect(ids).not.toContain(liker);
    expect(ids).not.toContain(nonLiker);
    expect(ids).toHaveLength(PROFILES.length - 2);
  });

  it("is empty once everyone has been swiped", async () => {
    const d = setup();
    for (const p of PROFILES) await recordSwipe(d, p.id, "pass");
    expect(await getFeed(d)).toEqual([]);
  });
});

describe("POST /swipe logic", () => {
  it("creates a match only when the other person already liked the user", async () => {
    const d = setup();
    const res = await recordSwipe(d, liker, "like");
    expect(res.matched).toBe(true);
    if (res.matched) expect(res.match.profile.id).toBe(liker);
  });

  it("does not match on a like that isn't mutual", async () => {
    expect(await recordSwipe(setup(), nonLiker, "like")).toEqual({ matched: false });
  });

  it("does not match when the user passes on someone who liked them", async () => {
    const d = setup();
    expect(await recordSwipe(d, liker, "pass")).toEqual({ matched: false });
    expect(await getMatches(d)).toEqual([]);
  });

  it("rejects a second swipe on the same profile with 409", async () => {
    const d = setup();
    await recordSwipe(d, liker, "pass");
    await expect(recordSwipe(d, liker, "like")).rejects.toMatchObject({ status: 409 });
    expect(await getMatches(d)).toEqual([]); // the pass can't be turned into a match later
  });

  it("handles two quick likes on the same profile safely (only one match)", async () => {
    const d = setup();
    const results = await Promise.allSettled([recordSwipe(d, liker, "like"), recordSwipe(d, liker, "like")]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(await getMatches(d)).toHaveLength(1);
  });

  it("returns 404 for an unknown profile", async () => {
    await expect(recordSwipe(setup(), "nope", "like")).rejects.toMatchObject({ status: 404 });
  });

  it("validates the request body", () => {
    expect(() => parseSwipeBody(null)).toThrow(DiscoverError);
    expect(() => parseSwipeBody({ profileId: "p01" })).toThrow(/direction/);
    expect(() => parseSwipeBody({ direction: "like" })).toThrow(/profileId/);
    expect(() => parseSwipeBody({ profileId: "p01", direction: "superlike" })).toThrow(/direction/);
    expect(parseSwipeBody({ profileId: "p01", direction: "like" })).toEqual({ profileId: "p01", direction: "like" });
  });
});

describe("GET /matches logic", () => {
  it("lists all mutual matches, newest first", async () => {
    const d = setup();
    const [a, b] = [...INBOUND_LIKES];
    await recordSwipe(d, a, "like");
    await recordSwipe(d, nonLiker, "like");
    await recordSwipe(d, b, "like");
    expect((await getMatches(d)).map((m) => m.profile.id)).toEqual([b, a]);
  });

  it("reset clears swipes and matches", async () => {
    const d = setup();
    await recordSwipe(d, liker, "like");
    await resetDemo(d);
    expect(await getMatches(d)).toEqual([]);
    expect(await getFeed(d)).toHaveLength(PROFILES.length);
  });
});

describe("privacy: never reveal who liked the user unless mutual", () => {
  const forbiddenKeys = ["likedYou", "likesYou", "likedUser", "liked", "inboundLike", "likesCurrentUser"];

  it("feed items carry only public profile fields", async () => {
    for (const p of await getFeed(setup())) {
      expect(Object.keys(p).sort()).toEqual(["age", "bio", "id", "interests", "name", "photo", "place"]);
      for (const k of forbiddenKeys) expect(p).not.toHaveProperty(k);
    }
  });

  it("feed order does not depend on who liked the user", async () => {
    const withLikes = (await getFeed(setup())).map((p) => p.id);
    const d = { ...setup(), inboundLikes: new Set<string>() };
    const withoutLikes = (await getFeed(d)).map((p) => p.id);
    expect(withLikes).toEqual(withoutLikes);
  });

  it("likers are not bunched at the top of the feed", async () => {
    const top = (await getFeed(setup())).slice(0, INBOUND_LIKES.size).map((p) => p.id);
    expect(top.every((id) => INBOUND_LIKES.has(id))).toBe(false);
  });

  it("a pass gives the same answer for a liker and a non-liker", async () => {
    const d = setup();
    expect(await recordSwipe(d, liker, "pass")).toEqual(await recordSwipe(d, nonLiker, "pass"));
  });

  it("matches list only contains people the user liked back", async () => {
    const d = setup();
    for (const p of PROFILES) await recordSwipe(d, p.id, INBOUND_LIKES.has(p.id) ? "pass" : "like");
    expect(await getMatches(d)).toEqual([]);
  });
});
