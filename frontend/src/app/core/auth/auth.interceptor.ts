import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const isAuthCall = request.url.includes('/auth/');
  const accessToken = authService.accessToken();
  const authorizedRequest =
    accessToken && !isAuthCall ? request.clone({ setHeaders: { Authorization: `Bearer ${accessToken}` } }) : request;

  return next(authorizedRequest).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401 && !isAuthCall) {
        return authService.refresh().pipe(
          switchMap((session) =>
            next(request.clone({ setHeaders: { Authorization: `Bearer ${session.accessToken}` } })),
          ),
          catchError((refreshError: unknown) => {
            authService.clearSession();
            router.navigate(['/login']);
            return throwError(() => refreshError);
          }),
        );
      }
      return throwError(() => error);
    }),
  );
};
