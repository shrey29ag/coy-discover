"use client";
import { motion } from "framer-motion";
import type { Match } from "@/lib/types";
import Avatar from "./Avatar";

export default function MatchModal({ match, onClose, onViewMatches }: { match: Match; onClose: () => void; onViewMatches: () => void }) {
  return (
    <motion.div className="overlay" role="dialog" aria-modal="true" aria-labelledby="match-title" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="match-box" initial={{ scale: 0.7, y: 30 }} animate={{ scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 260, damping: 18 }}>
        <h2 id="match-title" className="match-title">It&apos;s a match!</h2>
        <p className="match-sub">You and {match.profile.name} like each other.</p>
        <div className="match-photos">
          <div className="me-bubble" aria-label="You">You</div>
          <span className="heart" aria-hidden>♥</span>
          <Avatar src={match.profile.photo} name={match.profile.name} className="match-photo" />
        </div>
        <button className="btn primary" onClick={onViewMatches}>See matches</button>
        <button className="btn ghost" onClick={onClose} autoFocus>Keep swiping</button>
      </motion.div>
    </motion.div>
  );
}
