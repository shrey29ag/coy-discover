"use client";
import { motion, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import type { PublicProfile, SwipeDirection } from "@/lib/types";
import Avatar from "./Avatar";

const SWIPE_DISTANCE = 110; // px
const SWIPE_VELOCITY = 600; // px/s

export const cardVariants = {
  enter: { scale: 0.95, y: 12, opacity: 0 },
  center: { scale: 1, y: 0, opacity: 1 },
  exit: (dir: SwipeDirection) => ({
    x: dir === "like" ? 520 : -520,
    rotate: dir === "like" ? 22 : -22,
    opacity: 0,
    transition: { duration: 0.32 },
  }),
};

interface Props {
  profile: PublicProfile;
  isTop: boolean;
  onSwipe: (dir: SwipeDirection) => void;
}

export default function SwipeCard({ profile, isTop, onSwipe }: Props) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-240, 240], [-14, 14]);
  const likeOpacity = useTransform(x, [20, SWIPE_DISTANCE], [0, 1]);
  const nopeOpacity = useTransform(x, [-SWIPE_DISTANCE, -20], [1, 0]);

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x > SWIPE_DISTANCE || info.velocity.x > SWIPE_VELOCITY) onSwipe("like");
    else if (info.offset.x < -SWIPE_DISTANCE || info.velocity.x < -SWIPE_VELOCITY) onSwipe("pass");
  }

  return (
    <motion.article
      className={`card ${isTop ? "top" : "behind"}`}
      style={isTop ? { x, rotate } : undefined}
      drag={isTop ? "x" : false}
      dragSnapToOrigin
      dragElastic={0.9}
      onDragEnd={isTop ? handleDragEnd : undefined}
      variants={cardVariants}
      initial="enter"
      animate={isTop ? "center" : { scale: 0.95, y: 12, opacity: 1 }}
      exit="exit"
      transition={{ type: "spring", stiffness: 300, damping: 28 }}
      aria-hidden={!isTop}
      aria-label={isTop ? `${profile.name}, ${profile.age}` : undefined}
      data-testid={isTop ? "top-card" : undefined}
    >
      <Avatar src={profile.photo} name={profile.name} className="card-photo" />
      {isTop && (
        <>
          <motion.div className="stamp stamp-like" style={{ opacity: likeOpacity }}>LIKE</motion.div>
          <motion.div className="stamp stamp-nope" style={{ opacity: nopeOpacity }}>NOPE</motion.div>
        </>
      )}
      <div className="card-info">
        <h2>
          {profile.name}, <span className="age">{profile.age}</span>
        </h2>
        <p className="place">📍 {profile.place}</p>
        <p className="bio">{profile.bio}</p>
        <ul className="chips">
          {profile.interests.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      </div>
    </motion.article>
  );
}
