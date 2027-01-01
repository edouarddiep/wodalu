import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Page } from '../catalogue/catalogue.model';
import { AuditEvent } from './audit.model';

@Injectable({ providedIn: 'root' })
export class AuditService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/audit`;

  list(page: number): Observable<Page<AuditEvent>> {
    return this.http.get<Page<AuditEvent>>(this.baseUrl, { params: { page, size: 50, sort: 'createdAt,desc' } });
  }
}
