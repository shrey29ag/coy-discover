"use client";
import type { Match } from "@/lib/types";
import Avatar from "./Avatar";

export default function MatchesList({ matches, loading }: { matches: Match[]; loading: boolean }) {
  if (loading) return <p className="muted center">Loading matches…</p>;
  if (matches.length === 0) {
    return (
      <div className="empty">
        <div className="empty-icon" aria-hidden>💌</div>
        <h2>No matches yet</h2>
        <p className="muted">When someone you like also likes you, they show up here.</p>
      </div>
    );
  }
  return (
    <ul className="matches" aria-label="Your matches">
      {matches.map((m) => (
        <li key={m.profile.id} className="match-row">
          <Avatar src={m.profile.photo} name={m.profile.name} className="match-thumb" />
          <div>
            <p className="match-name">{m.profile.name}, {m.profile.age}</p>
            <p className="muted small">{m.profile.place} · matched {new Date(m.matchedAt).toLocaleDateString()}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
