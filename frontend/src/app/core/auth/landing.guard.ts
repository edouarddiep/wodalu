import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/** Atterrissage par défaut : gestion du club pour le staff, accueil personnel pour l'adhérent. */
export const landingGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const role = authService.currentUser()?.role;
  return router.createUrlTree([role === 'ADMIN' || role === 'COACH' ? '/staff' : '/planning']);
};
