import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { UserSummary } from '../auth/auth.model';

export interface UpdateProfileRequest {
  displayName: string;
  email: string;
  phone: string | null;
}

@Injectable({ providedIn: 'root' })
export class UserProfileService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/users/me`;

  updateProfile(request: UpdateProfileRequest): Observable<UserSummary> {
    return this.http.put<UserSummary>(this.baseUrl, request);
  }

  uploadAvatar(file: File): Observable<UserSummary> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<UserSummary>(`${this.baseUrl}/avatar`, formData);
  }
}
