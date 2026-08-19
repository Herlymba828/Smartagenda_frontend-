import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { Auth } from '../services/auth.js';

/**
 * Guard d'authentification.
 *
 * Protège les routes qui nécessitent un utilisateur connecté.
 * Vérifie uniquement la présence d'un token JWT en mémoire — la validité
 * du token est contrôlée côté serveur ; un token expiré déclenchera un 401
 * qui sera intercepté par authInterceptor pour forcer la déconnexion.
 *
 * Redirection : si non authentifié → /auth/login
 */
export const authGuard: CanActivateFn = () => {
  const auth = inject(Auth);
  const router = inject(Router);

  if (auth.isAuthenticated) {
    return true;
  }

  // Redirige vers la page de connexion si aucun token n'est présent
  return router.createUrlTree(['/auth/login']);
};
