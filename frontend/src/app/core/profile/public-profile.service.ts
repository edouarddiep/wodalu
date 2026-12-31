import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PublicProfile } from './public-profile.model';

@Injectable({ providedIn: 'root' })
export class PublicProfileService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  get(userId: number): Observable<PublicProfile> {
    return this.http.get<PublicProfile>(`${this.baseUrl}/users/${userId}/public-profile`);
  }
}
