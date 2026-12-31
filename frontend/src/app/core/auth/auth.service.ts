import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, finalize, shareReplay, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginRequest, RegisterRequest, TokenPairResponse, UserSummary } from './auth.model';

const REFRESH_TOKEN_KEY = 'wodalu_refresh_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/auth`;

  private readonly accessTokenSignal = signal<string | null>(null);
  private readonly currentUserSignal = signal<UserSummary | null>(null);

  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.accessTokenSignal() !== null);

  accessToken(): string | null {
    return this.accessTokenSignal();
  }

  storedRefreshToken(): string | null {
    return sessionStorage.getItem(REFRESH_TOKEN_KEY);
  }

  login(request: LoginRequest): Observable<TokenPairResponse> {
    return this.http.post<TokenPairResponse>(`${this.baseUrl}/login`, request).pipe(tap((r) => this.applySession(r)));
  }

  register(request: RegisterRequest): Observable<TokenPairResponse> {
    return this.http
      .post<TokenPairResponse>(`${this.baseUrl}/register`, request)
      .pipe(tap((r) => this.applySession(r)));
  }

  /** Coalesce les rafraîchissements concordants : le refresh token tourne à chaque
   *  appel, donc deux requêtes 401 simultanées ne doivent déclencher qu'un seul refresh. */
  private refreshInFlight: Observable<TokenPairResponse> | null = null;

  refresh(): Observable<TokenPairResponse> {
    if (this.refreshInFlight) {
      return this.refreshInFlight;
    }
    const refreshToken = this.storedRefreshToken();
    this.refreshInFlight = this.http.post<TokenPairResponse>(`${this.baseUrl}/refresh`, { refreshToken }).pipe(
      tap((r) => this.applySession(r)),
      finalize(() => (this.refreshInFlight = null)),
      shareReplay({ bufferSize: 1, refCount: true }),
    );
    return this.refreshInFlight;
  }

  logout(): Observable<void> {
    const refreshToken = this.storedRefreshToken();
    return this.http.post<void>(`${this.baseUrl}/logout`, { refreshToken }).pipe(tap(() => this.clearSession()));
  }

  clearSession(): void {
    this.accessTokenSignal.set(null);
    this.currentUserSignal.set(null);
    sessionStorage.removeItem(REFRESH_TOKEN_KEY);
  }

  setCurrentUser(user: UserSummary): void {
    this.currentUserSignal.set(user);
  }

  private applySession(response: TokenPairResponse): void {
    this.accessTokenSignal.set(response.accessToken);
    this.currentUserSignal.set(response.user);
    sessionStorage.setItem(REFRESH_TOKEN_KEY, response.refreshToken);
  }
}
