import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateInviteRequest, Invite } from './invite.model';

@Injectable({ providedIn: 'root' })
export class InviteService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/invites`;

  create(request: CreateInviteRequest): Observable<Invite> {
    return this.http.post<Invite>(this.baseUrl, request);
  }
}
