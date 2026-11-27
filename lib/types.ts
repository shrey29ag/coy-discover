export type SwipeDirection = "like" | "pass";

/** What any client is allowed to see about a profile. */
export interface PublicProfile {
  id: string;
  name: string;
  age: number;
  photo: string;
  bio: string;
  place: string; // city or college
  interests: string[];
}

export interface SwipeRecord {
  direction: SwipeDirection;
  at: string; // ISO time
}

export interface MatchRecord {
  profileId: string;
  matchedAt: string;
}

/** Everything persisted for the single logged-in user. */
export interface DbState {
  swipes: Record<string, SwipeRecord>;
  matches: MatchRecord[];
}

export interface Match {
  profile: PublicProfile;
  matchedAt: string;
}

export type SwipeResult = { matched: false } | { matched: true; match: Match };
