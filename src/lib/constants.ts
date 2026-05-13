export const CATEGORIES = ["jobs", "fitness", "language", "other"] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  jobs: "Jobs & Career",
  fitness: "Fitness & Health",
  language: "Language Learning",
  other: "Other",
};

export const CATEGORY_EMOJI: Record<Category, string> = {
  jobs: "💼",
  fitness: "💪",
  language: "🗣️",
  other: "🎯",
};

export const COMMITMENT_STATUSES = ["active", "completed", "abandoned"] as const;
export type CommitmentStatus = (typeof COMMITMENT_STATUSES)[number];

export const REACTIONS = ["fire", "clap", "keep_going", "proud_of_you"] as const;
export type Reaction = (typeof REACTIONS)[number];

export const REACTION_EMOJI: Record<Reaction, string> = {
  fire: "🔥",
  clap: "👏",
  keep_going: "💪",
  proud_of_you: "🥹",
};

export const REACTION_LABELS: Record<Reaction, string> = {
  fire: "Fire",
  clap: "Clap",
  keep_going: "Keep Going",
  proud_of_you: "Proud of You",
};

export const MIN_DURATION_DAYS = 3;
export const MAX_DURATION_DAYS = 14;
export const MAX_UPDATE_LENGTH = 500;

export const INVITE_STATUSES = ["pending", "accepted", "expired"] as const;
export type InviteStatus = (typeof INVITE_STATUSES)[number];

export const NOTIFICATION_TYPES = [
  "witness_invite",
  "witness_accepted",
  "new_update",
  "new_reaction",
  "commitment_completed",
  "streak_milestone",
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];
