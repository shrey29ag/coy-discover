"use client";
import { AnimatePresence } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Match, PublicProfile, SwipeDirection } from "@/lib/types";
import { api } from "./api";
import MatchModal from "./MatchModal";
import MatchesList from "./MatchesList";
import SwipeCard from "./SwipeCard";

type View = "discover" | "matches";

export default function DiscoverView() {
  const [view, setView] = useState<View>("discover");
  const [deck, setDeck] = useState<PublicProfile[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exitDir, setExitDir] = useState<SwipeDirection>("pass");
  const [newMatch, setNewMatch] = useState<Match | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pending = useRef(new Set<string>());

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 1400);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [f, m] = await Promise.all([api.feed(), api.matches()]);
      setDeck(f.profiles);
      setMatches(m.matches);
    } catch {
      setError("Couldn't load profiles. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const swipe = useCallback(
    async (dir: SwipeDirection) => {
      const profile = deck[0];
      if (!profile || pending.current.has(profile.id) || newMatch) return;
      pending.current.add(profile.id);
      setExitDir(dir);
      // Optimistic: the card leaves right away, the server confirms in the background.
      setDeck((d) => d.filter((p) => p.id !== profile.id));
      showToast(dir === "like" ? `♥ You liked ${profile.name}` : `Passed on ${profile.name}`);
      try {
        const res = await api.swipe(profile.id, dir);
        if (res.matched) {
          setMatches((m) => [res.match, ...m.filter((x) => x.profile.id !== res.match.profile.id)]);
          setNewMatch(res.match);
        }
      } catch (err) {
        // 409 means the server already has this swipe (e.g. double tap); nothing to undo.
        if ((err as { status?: number }).status !== 409) {
          setDeck((d) => [profile, ...d]);
          showToast("Couldn't save that swipe. Try again.");
        }
      } finally {
        pending.current.delete(profile.id);
      }
    },
    [deck, newMatch, showToast],
  );

  useEffect(() => {
    if (view !== "discover") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") void swipe("like");
      if (e.key === "ArrowLeft") void swipe("pass");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [swipe, view]);

  async function resetDemo() {
    await api.reset();
    await load();
    setView("discover");
  }

  const visible = deck.slice(0, 2);

  return (
    <section className="discover">
      <header className="discover-header">
        <h1 className="brand">coy</h1>
        <div className="segmented" role="tablist" aria-label="Discover views">
          <button role="tab" aria-selected={view === "discover"} className={view === "discover" ? "on" : ""} onClick={() => setView("discover")}>
            Discover
          </button>
          <button role="tab" aria-selected={view === "matches"} className={view === "matches" ? "on" : ""} onClick={() => setView("matches")}>
            Matches{matches.length > 0 ? ` (${matches.length})` : ""}
          </button>
        </div>
      </header>

      {view === "matches" ? (
        <MatchesList matches={matches} loading={loading} />
      ) : loading ? (
        <p className="muted center">Finding people near you…</p>
      ) : error ? (
        <div className="empty">
          <p>{error}</p>
          <button className="btn primary" onClick={() => void load()}>Retry</button>
        </div>
      ) : deck.length === 0 ? (
        <div className="empty" data-testid="empty-state">
          <div className="empty-icon" aria-hidden>🌙</div>
          <h2>You&apos;re all caught up</h2>
          <p className="muted">You&apos;ve seen everyone for now. Check back later for new people.</p>
          <button className="btn primary" onClick={() => setView("matches")}>See your matches</button>
          <button className="btn ghost small" onClick={() => void resetDemo()}>Reset demo</button>
        </div>
      ) : (
        <>
          <div className="deck">
            <AnimatePresence custom={exitDir}>
              {[...visible].reverse().map((p) => (
                <SwipeCard key={p.id} profile={p} isTop={p.id === visible[0].id} onSwipe={(d) => void swipe(d)} />
              ))}
            </AnimatePresence>
          </div>
          <div className="actions">
            <button className="round pass" aria-label="Pass" onClick={() => void swipe("pass")}>✕</button>
            <button className="round like" aria-label="Like" onClick={() => void swipe("like")}>♥</button>
          </div>
          <p className="hint muted small">Drag the card, tap the buttons, or use ← → keys</p>
        </>
      )}

      <div className={`toast ${toast ? "show" : ""}`} role="status" aria-live="polite">{toast}</div>

      <AnimatePresence>
        {newMatch && (
          <MatchModal
            match={newMatch}
            onClose={() => setNewMatch(null)}
            onViewMatches={() => {
              setNewMatch(null);
              setView("matches");
            }}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
