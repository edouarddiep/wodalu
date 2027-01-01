import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Role } from '../auth/auth.model';
import { Member } from './member.model';

@Injectable({ providedIn: 'root' })
export class MemberService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  list(): Observable<Member[]> {
    return this.http.get<Member[]>(`${this.baseUrl}/users`);
  }

  setActive(id: number, active: boolean): Observable<Member> {
    return this.http.put<Member>(`${this.baseUrl}/users/${id}/active`, { active });
  }

  changeRole(id: number, role: Role): Observable<Member> {
    return this.http.patch<Member>(`${this.baseUrl}/team/${id}/role`, { role });
  }
}
