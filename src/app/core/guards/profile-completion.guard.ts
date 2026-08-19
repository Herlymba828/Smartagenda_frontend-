import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { Auth } from '../services/auth.js';

/**
 * Guard de complétion de profil.
 *
 * Miroir côté client du ProfileCompletionGuard de l'API : les comptes créés
 * avant l'introduction du rôle technique et de la profession n'ont pas ces
 * informations, et l'API leur refuse les routes métier avec le code
 * PROFILE_INCOMPLETE. Ce guard les envoie remplir l'écran dédié plutôt que
 * de les laisser tomber sur une page vide remplie d'erreurs 403.
 *
 * Doit être combiné à authGuard, qui garantit la présence d'un token.
 */
export const profileCompletionGuard: CanActivateFn = async () => {
  const auth = inject(Auth);
  const router = inject(Router);

  try {
    const profile = await auth.ensureProfile();
    if (profile.profileCompleted === false) {
      return router.createUrlTree(['/complete-profile']);
    }
    return true;
  } catch {
    auth.logout();
    return router.createUrlTree(['/auth/login']);
  }
};

/**
 * Protège l'écran de complétion lui-même : un profil déjà complet n'a rien
 * à y faire et repart vers son tableau de bord.
 */
export const incompleteProfileGuard: CanActivateFn = async () => {
  const auth = inject(Auth);
  const router = inject(Router);

  try {
    const profile = await auth.ensureProfile();
    if (profile.profileCompleted === false) {
      return true;
    }
    return router.createUrlTree([auth.getRoleRoute(profile.role)]);
  } catch {
    auth.logout();
    return router.createUrlTree(['/auth/login']);
  }
};
