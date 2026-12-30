import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Page } from '../catalogue/catalogue.model';
import { BlockedMember, FeedEntry, ScoreComment } from './social.model';

@Injectable({ providedIn: 'root' })
export class SocialService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  feed(page: number, size = 20): Observable<Page<FeedEntry>> {
    return this.http.get<Page<FeedEntry>>(`${this.baseUrl}/social/feed`, { params: { page, size } });
  }

  like(scoreId: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/social/scores/${scoreId}/like`, {});
  }

  unlike(scoreId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/social/scores/${scoreId}/like`);
  }

  comments(scoreId: number): Observable<ScoreComment[]> {
    return this.http.get<ScoreComment[]>(`${this.baseUrl}/social/scores/${scoreId}/comments`);
  }

  addComment(scoreId: number, text: string): Observable<ScoreComment> {
    return this.http.post<ScoreComment>(`${this.baseUrl}/social/scores/${scoreId}/comments`, { text });
  }

  deleteComment(commentId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/social/comments/${commentId}`);
  }

  blockedMembers(): Observable<BlockedMember[]> {
    return this.http.get<BlockedMember[]>(`${this.baseUrl}/social/blocks`);
  }

  block(userId: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/social/blocks/${userId}`, {});
  }

  unblock(userId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/social/blocks/${userId}`);
  }
}
