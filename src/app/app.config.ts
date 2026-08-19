import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes.js';
import { authInterceptor } from './core/interceptors/auth.interceptor.js';

/**
 * Configuration globale de l'application Angular.
 *
 * Déclare les providers racine utilisés dans toute l'application :
 * - Gestionnaire d'erreurs global du navigateur
 * - Router avec les routes définies dans app.routes.ts
 * - HttpClient avec l'intercepteur d'authentification JWT
 */
export const appConfig: ApplicationConfig = {
  providers: [
    // Capture les erreurs non gérées dans le navigateur (ex: rejets de promesses)
    provideBrowserGlobalErrorListeners(),
    // Enregistre le router avec la configuration des routes de l'application
    provideRouter(routes),
    // HttpClient avec l'intercepteur qui injecte automatiquement le token JWT
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
};
