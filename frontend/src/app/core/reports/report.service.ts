import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ClassType } from '../planning/planning.model';
import { WeeklyReport } from './report.model';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/reports`;

  weekly(from: string, to: string, type: ClassType | null): Observable<WeeklyReport> {
    const params: Record<string, string> = { from, to };
    if (type) {
      params['type'] = type;
    }
    return this.http.get<WeeklyReport>(`${this.baseUrl}/weekly`, { params });
  }
}
