import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { Auth, UserProfile } from '../services/auth.js';

/**
 * Factory de guard de rôle.
 *
 * Retourne un CanActivateFn qui vérifie que le rôle de l'utilisateur connecté
 * est présent dans la liste des rôles autorisés pour la route.
 *
 * Doit toujours être utilisé en combinaison avec authGuard pour garantir
 * qu'un token est présent avant de tenter de récupérer le profil.
 *
 * Comportement :
 * - Non connecté → redirige vers /auth/login
 * - Rôle autorisé → accès accordé
 * - Rôle non autorisé → redirige vers le dashboard du rôle de l'utilisateur
 * - Erreur de profil → déconnecte et redirige vers /auth/login
 *
 * @param allowedRoles - Liste des rôles autorisés à accéder à la route.
 *
 * @example
 * canActivate: [authGuard, roleGuard(['admin', 'teacher'])]
 */
export const roleGuard = (
  allowedRoles: UserProfile['role'][],
): CanActivateFn => {
  return async () => {
    const auth = inject(Auth);
    const router = inject(Router);

    if (!auth.isAuthenticated) {
      return router.createUrlTree(['/auth/login']);
    }

    try {
      const profile = await auth.ensureProfile();

      // Rôle autorisé : accès accordé
      if (allowedRoles.includes(profile.role)) {
        return true;
      }

      // Rôle non autorisé : redirige vers le dashboard approprié
      return router.createUrlTree([auth.getRoleRoute(profile.role)]);
    } catch {
      // Profil irrécupérable : déconnecte et renvoie vers la connexion
      auth.logout();
      return router.createUrlTree(['/auth/login']);
    }
  };
};
