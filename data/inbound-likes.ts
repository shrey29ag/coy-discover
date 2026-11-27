// PRIVATE: profiles that have already liked the logged-in user.
// This list is server-only. It must never be sent to the client directly;
// it is only used to decide whether a like from the user creates a match.
export const INBOUND_LIKES: ReadonlySet<string> = new Set([
  "p02", "p03", "p06", "p09", "p13", "p17", "p21", "p23", "p26", "p29", "p31",
]);
