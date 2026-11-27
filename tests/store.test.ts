import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PROFILES } from "@/data/profiles";
import { INBOUND_LIKES } from "@/data/inbound-likes";
import { getFeed, getMatches, recordSwipe } from "@/lib/discover";
import { createFileStore } from "@/lib/store";

const tmpFile = () => path.join(mkdtempSync(path.join(tmpdir(), "coy-")), "db.json");

describe("file store", () => {
  it("keeps swipes and matches across a restart (new store on the same file)", async () => {
    const file = tmpFile();
    const liker = [...INBOUND_LIKES][0];
    const first = { store: createFileStore(file), profiles: PROFILES, inboundLikes: INBOUND_LIKES };
    await recordSwipe(first, liker, "like");
    await recordSwipe(first, "p01", "pass");

    const second = { store: createFileStore(file), profiles: PROFILES, inboundLikes: INBOUND_LIKES };
    expect((await getMatches(second)).map((m) => m.profile.id)).toEqual([liker]);
    const feedIds = (await getFeed(second)).map((p) => p.id);
    expect(feedIds).not.toContain(liker);
    expect(feedIds).not.toContain("p01");
  });

  it("starts empty when the file doesn't exist", async () => {
    const store = createFileStore(tmpFile());
    expect(await store.read()).toEqual({ swipes: {}, matches: [] });
  });

  it("never stores who liked the user (that stays in server code)", async () => {
    const file = tmpFile();
    await recordSwipe({ store: createFileStore(file), profiles: PROFILES, inboundLikes: INBOUND_LIKES }, "p01", "like");
    expect(Object.keys(JSON.parse(readFileSync(file, "utf8"))).sort()).toEqual(["matches", "swipes"]);
  });

  it("serializes many swipes fired at once without losing any", async () => {
    const file = tmpFile();
    const d = { store: createFileStore(file), profiles: PROFILES, inboundLikes: INBOUND_LIKES };
    await Promise.all(PROFILES.map((p) => recordSwipe(d, p.id, "pass")));
    expect(Object.keys(JSON.parse(readFileSync(file, "utf8")).swipes)).toHaveLength(PROFILES.length);
  });

  it("fails loudly on a corrupt file instead of silently wiping it", async () => {
    const file = tmpFile();
    writeFileSync(file, "{not json");
    await expect(createFileStore(file).read()).rejects.toThrow();
  });
});
