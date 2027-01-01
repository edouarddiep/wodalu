import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from './auth.service';

/**
 * Combine authentification et rôle staff en un seul garde asynchrone : évite
 * toute course entre le rafraîchissement de session et la lecture du rôle
 * quand deux gardes distincts s'exécuteraient en parallèle sur la même route.
 */
export const staffGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const checkRole = () => {
    const role = authService.currentUser()?.role;
    return role === 'ADMIN' || role === 'COACH' ? true : router.createUrlTree(['/planning']);
  };

  if (authService.isAuthenticated()) {
    return checkRole();
  }
  if (!authService.storedRefreshToken()) {
    return router.createUrlTree(['/login']);
  }
  return authService.refresh().pipe(
    map(() => checkRole()),
    catchError(() => of(router.createUrlTree(['/login']))),
  );
};
