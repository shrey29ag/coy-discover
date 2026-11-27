/** @type {import('next').NextConfig} */
const nextConfig = {
  // The assignment asks for GET /feed, POST /swipe and GET /matches.
  // They are served by the route handlers under /api/*.
  async rewrites() {
    return [
      { source: "/feed", destination: "/api/feed" },
      { source: "/swipe", destination: "/api/swipe" },
      { source: "/matches", destination: "/api/matches" },
    ];
  },
};
export default nextConfig;
