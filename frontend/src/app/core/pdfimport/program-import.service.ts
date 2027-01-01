import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ImportDraftDay, ProgramImport, PublishImportResult } from './program-import.model';

@Injectable({ providedIn: 'root' })
export class ProgramImportService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/program-imports`;

  create(days: ImportDraftDay[]): Observable<ProgramImport> {
    return this.http.post<ProgramImport>(this.baseUrl, { days });
  }

  currentDraft(): Observable<ProgramImport> {
    return this.http.get<ProgramImport>(`${this.baseUrl}/draft`);
  }

  update(id: number, days: ImportDraftDay[]): Observable<ProgramImport> {
    return this.http.patch<ProgramImport>(`${this.baseUrl}/${id}`, { days });
  }

  publish(id: number, confirmReplace: boolean): Observable<PublishImportResult> {
    return this.http.post<PublishImportResult>(`${this.baseUrl}/${id}/publish`, { confirmReplace });
  }

  cancel(id: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${id}/cancel`, {});
  }
}
