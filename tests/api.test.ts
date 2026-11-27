import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";

// Point the route handlers at a throwaway database before they load.
process.env.COY_DB_PATH = path.join(mkdtempSync(path.join(tmpdir(), "coy-api-")), "db.json");

let feed: typeof import("@/app/api/feed/route");
let swipe: typeof import("@/app/api/swipe/route");
let matches: typeof import("@/app/api/matches/route");

beforeAll(async () => {
  feed = await import("@/app/api/feed/route");
  swipe = await import("@/app/api/swipe/route");
  matches = await import("@/app/api/matches/route");
});

const post = (body: unknown) =>
  swipe.POST(new Request("http://x/swipe", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) }));

describe("HTTP API", () => {
  it("GET /feed returns profiles without cache", async () => {
    const res = await feed.GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect((await res.json()).profiles.length).toBeGreaterThanOrEqual(30);
  });

  it("POST /swipe returns 400 for bad JSON and bad fields", async () => {
    expect((await post("{oops")).status).toBe(400);
    expect((await post({ profileId: "p01", direction: "maybe" })).status).toBe(400);
  });

  it("POST /swipe → match → GET /matches → 409 on repeat", async () => {
    const res = await post({ profileId: "p02", direction: "like" }); // p02 liked the user
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ matched: true, match: { profile: { id: "p02" } } });

    const m = await (await matches.GET()).json();
    expect(m.matches.map((x: { profile: { id: string } }) => x.profile.id)).toEqual(["p02"]);

    expect((await post({ profileId: "p02", direction: "like" })).status).toBe(409);
    const ids = (await (await feed.GET()).json()).profiles.map((p: { id: string }) => p.id);
    expect(ids).not.toContain("p02");
  });

  it("POST /swipe returns 404 for an unknown profile", async () => {
    expect((await post({ profileId: "ghost", direction: "like" })).status).toBe(404);
  });
});
