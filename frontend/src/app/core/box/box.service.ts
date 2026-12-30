import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BoxSettings, BoxTheme } from './box.model';

@Injectable({ providedIn: 'root' })
export class BoxService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  getTheme(): Observable<BoxTheme> {
    return this.http.get<BoxTheme>(`${this.baseUrl}/public/box-theme`);
  }

  getSettings(): Observable<BoxSettings> {
    return this.http.get<BoxSettings>(`${this.baseUrl}/box-settings`);
  }

  updateSettings(settings: BoxSettings): Observable<BoxSettings> {
    return this.http.put<BoxSettings>(`${this.baseUrl}/box-settings`, settings);
  }
}
