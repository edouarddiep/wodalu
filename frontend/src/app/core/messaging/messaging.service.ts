import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ConversationSummary, Message } from './messaging.model';

@Injectable({ providedIn: 'root' })
export class MessagingService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/messages`;

  myThread(): Observable<Message[]> {
    return this.http.get<Message[]>(`${this.baseUrl}/me`);
  }

  sendAsMember(body: string): Observable<Message> {
    return this.http.post<Message>(`${this.baseUrl}/me`, { body });
  }

  inbox(): Observable<ConversationSummary[]> {
    return this.http.get<ConversationSummary[]>(`${this.baseUrl}/conversations`);
  }

  threadWithMember(memberId: number): Observable<Message[]> {
    return this.http.get<Message[]>(`${this.baseUrl}/conversations/${memberId}`);
  }

  replyToMember(memberId: number, body: string): Observable<Message> {
    return this.http.post<Message>(`${this.baseUrl}/conversations/${memberId}`, { body });
  }
}
