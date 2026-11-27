import { promises as fs } from "node:fs";
import path from "node:path";
import type { DbState } from "./types";

export interface Store {
  read(): Promise<DbState>;
  /** Runs `fn` on the latest state and saves what it returns. Calls are serialized. */
  update<T>(fn: (state: DbState) => { state: DbState; result: T }): Promise<T>;
}

export const emptyState = (): DbState => ({ swipes: {}, matches: [] });

/** In-memory store, used by tests. */
export function createMemoryStore(initial: DbState = emptyState()): Store {
  let state: DbState = structuredClone(initial);
  let queue: Promise<unknown> = Promise.resolve();
  return {
    async read() {
      await queue;
      return structuredClone(state);
    },
    update(fn) {
      const run = queue.then(() => {
        const out = fn(structuredClone(state));
        state = out.state;
        return out.result;
      });
      queue = run.catch(() => undefined);
      return run;
    },
  };
}

/**
 * JSON file store. Writes go to a temp file and are renamed into place, so a
 * crash mid-write never leaves a half-written database. All updates in this
 * process run one at a time, so two quick swipes can't overwrite each other.
 */
export function createFileStore(filePath: string): Store {
  let queue: Promise<unknown> = Promise.resolve();

  async function load(): Promise<DbState> {
    try {
      const raw = await fs.readFile(filePath, "utf8");
      const parsed = JSON.parse(raw) as Partial<DbState>;
      return { swipes: parsed.swipes ?? {}, matches: parsed.matches ?? [] };
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === "ENOENT") return emptyState();
      throw err;
    }
  }

  async function save(state: DbState) {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    const tmp = `${filePath}.tmp-${process.pid}-${Date.now()}`;
    await fs.writeFile(tmp, JSON.stringify(state, null, 2));
    await fs.rename(tmp, filePath);
  }

  return {
    async read() {
      await queue;
      return load();
    },
    update(fn) {
      const run = queue.then(async () => {
        const out = fn(await load());
        await save(out.state);
        return out.result;
      });
      queue = run.catch(() => undefined);
      return run;
    },
  };
}

const globalForStore = globalThis as unknown as { __coyStore?: Store };

/** The app's store. Path can be changed with COY_DB_PATH. */
export function getStore(): Store {
  if (!globalForStore.__coyStore) {
    // Serverless hosts (e.g. Vercel) only allow writes under /tmp.
    const fallback = process.env.VERCEL ? "/tmp/coy-db.json" : path.join(process.cwd(), "data", "db.json");
    const file = process.env.COY_DB_PATH ?? fallback;
    globalForStore.__coyStore = createFileStore(file);
  }
  return globalForStore.__coyStore;
}
