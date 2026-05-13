import type { Category, CommitmentStatus, Reaction, InviteStatus, NotificationType } from "./constants";

export interface Profile {
  id: string;
  username: string;
  avatar_url: string | null;
  created_at: string;
}

export interface Commitment {
  id: string;
  user_id: string;
  title: string;
  category: Category;
  duration_days: number;
  start_date: string;
  end_date: string;
  status: CommitmentStatus;
  current_streak: number;
  longest_streak: number;
  created_at: string;
}

export interface CommitmentWithProfile extends Commitment {
  profiles: Profile;
}

export interface CommitmentUpdate {
  id: string;
  commitment_id: string;
  user_id: string;
  content: string;
  day_number: number;
  created_at: string;
}

export interface CommitmentUpdateWithReactions extends CommitmentUpdate {
  reactions: ReactionRecord[];
}

export interface Witness {
  id: string;
  commitment_id: string;
  witness_user_id: string;
  created_at: string;
}

export interface WitnessWithProfile extends Witness {
  profiles: Profile;
}

export interface ReactionRecord {
  id: string;
  update_id: string;
  user_id: string;
  reaction: Reaction;
  created_at: string;
}

export interface WitnessInvite {
  id: string;
  commitment_id: string;
  inviter_id: string;
  invitee_id: string | null;
  invite_code: string;
  status: InviteStatus;
  expires_at: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string;
  data: Record<string, unknown>;
  read: boolean;
  created_at: string;
}
