import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { Auth } from '../services/auth.js';

/**
 * Intercepteur HTTP d'authentification.
 *
 * S'applique automatiquement à toutes les requêtes HTTP sortantes grâce à
 * l'enregistrement dans provideHttpClient(withInterceptors([authInterceptor])).
 *
 * Deux responsabilités :
 * 1. Injection du token JWT — clone chaque requête pour ajouter le header
 *    `Authorization: Bearer <token>` si un token est présent en mémoire.
 *
 * 2. Gestion des erreurs 401 — si une requête retourne 401 (token expiré
 *    ou invalide) et que ce n'est pas la requête de login elle-même,
 *    déconnecte l'utilisateur et redirige vers /auth/login.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(Auth);
  const router = inject(Router);
  const token = auth.accessToken;

  // Clone la requête avec le header Authorization si un token est disponible
  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Sur un 401 hors login : déconnecte et redirige (token expiré / révoqué)
      if (error.status === 401 && !req.url.includes('/auth/login')) {
        auth.logout();
        void router.navigate(['/auth/login']);
      }
      // Propage l'erreur pour que le composant puisse la gérer
      return throwError(() => error);
    }),
  );
};
