"use client";
import { useState } from "react";

/** Photo with an initials fallback if the placeholder image fails to load. */
export default function Avatar({ src, name, className }: { src: string; name: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className={`avatar-fallback ${className ?? ""}`} aria-label={name}>
        {name.slice(0, 1)}
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={name} className={className} draggable={false} onError={() => setFailed(true)} />;
}
