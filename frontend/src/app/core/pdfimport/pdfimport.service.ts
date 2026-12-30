import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PdfImportPreview, PdfImportStatus } from './pdfimport.model';

@Injectable({ providedIn: 'root' })
export class PdfImportService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  status(): Observable<PdfImportStatus> {
    return this.http.get<PdfImportStatus>(`${this.baseUrl}/pdfimport/status`);
  }

  importFile(file: File): Observable<PdfImportPreview> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<PdfImportPreview>(`${this.baseUrl}/pdfimport`, formData);
  }
}
