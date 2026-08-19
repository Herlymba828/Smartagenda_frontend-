import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { Auth } from '../services/auth.js';

/**
 * Guard invité (pages accessibles uniquement si non connecté).
 *
 * Utilisé sur les routes /auth/login et /auth/register pour empêcher
 * un utilisateur déjà connecté d'y accéder inutilement.
 *
 * Comportement :
 * - Non connecté → accès autorisé (return true)
 * - Connecté → récupère le profil et redirige vers le dashboard du rôle
 * - Erreur lors de la récupération du profil → déconnecte et autorise l'accès
 */
export const guestGuard: CanActivateFn = async () => {
  const auth = inject(Auth);
  const router = inject(Router);

  // Utilisateur non connecté : laisse passer
  if (!auth.isAuthenticated) {
    return true;
  }

  try {
    // Utilisateur connecté : redirige vers son dashboard
    const profile = await auth.ensureProfile();
    return router.createUrlTree([auth.getRoleRoute(profile.role)]);
  } catch {
    // Profil irrécupérable (token invalide/expiré) : déconnecte et laisse passer
    auth.logout();
    return true;
  }
};
