import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  LeaderboardEntry,
  LiftRecordDto,
  PrResult,
  SaveCustomScoreRequest,
  SaveScoreRequest,
  ScoreDto,
  SuggestedLoadResult,
} from './score.model';

@Injectable({ providedIn: 'root' })
export class ScoreService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  saveForBlock(blockId: number, request: SaveScoreRequest): Observable<ScoreDto> {
    return this.http.put<ScoreDto>(`${this.baseUrl}/blocks/${blockId}/scores`, request);
  }

  myScoreForBlock(blockId: number): Observable<ScoreDto> {
    return this.http.get<ScoreDto>(`${this.baseUrl}/blocks/${blockId}/scores/me`);
  }

  leaderboardForBlock(blockId: number, sex?: string, levelGroup?: string): Observable<LeaderboardEntry[]> {
    const params: Record<string, string> = {};
    if (sex) {
      params['sex'] = sex;
    }
    if (levelGroup) {
      params['levelGroup'] = levelGroup;
    }
    return this.http.get<LeaderboardEntry[]>(`${this.baseUrl}/blocks/${blockId}/leaderboard`, { params });
  }

  suggestedLoadForMovement(movementId: number, reps: number, percent?: number): Observable<SuggestedLoadResult> {
    const params: Record<string, string | number> = { reps };
    if (percent) {
      params['percent'] = percent;
    }
    return this.http.get<SuggestedLoadResult>(`${this.baseUrl}/movements/${movementId}/suggested-load`, { params });
  }

  addMovementPr(movementId: number, reps: number, loadKg: number, performedOn: string): Observable<PrResult> {
    return this.http.post<PrResult>(`${this.baseUrl}/movements/${movementId}/prs`, { reps, loadKg, performedOn });
  }

  addComplexPr(complexId: number, loadKg: number, performedOn: string): Observable<PrResult> {
    return this.http.post<PrResult>(`${this.baseUrl}/complexes/${complexId}/prs`, { loadKg, performedOn });
  }

  addBenchmarkScore(benchmarkId: number, request: Partial<SaveScoreRequest>): Observable<ScoreDto> {
    return this.http.post<ScoreDto>(`${this.baseUrl}/benchmarks/${benchmarkId}/scores`, request);
  }

  addCustomScore(request: SaveCustomScoreRequest): Observable<ScoreDto> {
    return this.http.post<ScoreDto>(`${this.baseUrl}/scores/custom`, request);
  }

  movementHistory(movementId: number): Observable<LiftRecordDto[]> {
    return this.http.get<LiftRecordDto[]>(`${this.baseUrl}/movements/${movementId}/history`);
  }

  complexHistory(complexId: number): Observable<LiftRecordDto[]> {
    return this.http.get<LiftRecordDto[]>(`${this.baseUrl}/complexes/${complexId}/history`);
  }

  benchmarkHistory(benchmarkId: number): Observable<ScoreDto[]> {
    return this.http.get<ScoreDto[]>(`${this.baseUrl}/benchmarks/${benchmarkId}/history`);
  }

  uploadScorePhoto(scoreId: number, photo: Blob): Observable<ScoreDto> {
    const formData = new FormData();
    formData.append('file', photo, 'score.jpg');
    return this.http.post<ScoreDto>(`${this.baseUrl}/scores/${scoreId}/photo`, formData);
  }
}
