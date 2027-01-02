import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Benchmark, Complex, Movement, Page } from './catalogue.model';

@Injectable({ providedIn: 'root' })
export class CatalogueService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  searchMovements(search: string, size = 20): Observable<Page<Movement>> {
    let params = new HttpParams().set('size', size);
    if (search) {
      params = params.set('search', search);
    }
    return this.http.get<Page<Movement>>(`${this.baseUrl}/movements`, { params });
  }

  listComplexes(size = 50): Observable<Page<Complex>> {
    return this.http.get<Page<Complex>>(`${this.baseUrl}/complexes`, { params: { size } });
  }

  findOrCreateComplex(movementIds: number[]): Observable<Complex> {
    return this.http.post<Complex>(`${this.baseUrl}/complexes/find-or-create`, { movementIds });
  }

  listBenchmarks(size = 50): Observable<Page<Benchmark>> {
    return this.http.get<Page<Benchmark>>(`${this.baseUrl}/benchmarks`, { params: { size } });
  }
}
