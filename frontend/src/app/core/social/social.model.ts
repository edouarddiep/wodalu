import { ScoreType } from '../catalogue/catalogue.model';
import { ScoreDto } from '../score/score.model';

export interface FeedEntry {
  score: ScoreDto;
  label: string;
  scoreType: ScoreType;
  likeCount: number;
  likedByMe: boolean;
  commentCount: number;
}

export interface ScoreComment {
  id: number;
  scoreId: number;
  authorId: number;
  authorDisplayName: string;
  text: string;
  createdAt: string;
}

export interface BlockedMember {
  userId: number;
  displayName: string;
}
