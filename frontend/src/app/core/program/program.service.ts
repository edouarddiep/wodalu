import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DayStatus, ProgramDay } from './program.model';
import { SaveProgramDayRequest } from './save-program-day-request.model';

@Injectable({ providedIn: 'root' })
export class ProgramService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/program-days`;

  getDay(date: string): Observable<ProgramDay> {
    return this.http.get<ProgramDay>(`${this.baseUrl}/${date}`);
  }

  weekStatus(from: string, to: string): Observable<DayStatus[]> {
    return this.http.get<DayStatus[]>(`${this.baseUrl}/week-status`, { params: { from, to } });
  }

  save(date: string, request: SaveProgramDayRequest): Observable<ProgramDay> {
    return this.http.put<ProgramDay>(`${this.baseUrl}/${date}`, request);
  }

  publish(date: string): Observable<ProgramDay> {
    return this.http.post<ProgramDay>(`${this.baseUrl}/${date}/publish`, {});
  }

  duplicateDay(source: string, target: string): Observable<ProgramDay> {
    return this.http.post<ProgramDay>(`${this.baseUrl}/duplicate-day`, null, {
      params: { source, target },
    });
  }
}
