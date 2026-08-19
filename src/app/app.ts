import { Component, OnInit } from '@angular/core';
import { NgIf } from '@angular/common';
import { Router, RouterLink, RouterOutlet } from '@angular/router';

import { Auth } from './core/services/auth.js';

/**
 * Composant racine de l'application SmartAgenda.
 *
 * Responsabilités :
 * - Affiche le header de navigation global (liens dynamiques selon le rôle et l'état de connexion)
 * - Héberge le <router-outlet> qui rend le composant de la route active
 * - Charge le profil au démarrage si un token est déjà présent (reconnexion après rechargement)
 * - Expose la méthode logout et le label de rôle pour le template
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, NgIf],
  template: `
    <div class="min-h-screen bg-slate-50 text-slate-900">
      <header class="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <a routerLink="/" class="text-lg font-semibold tracking-tight text-slate-900">SmartAgenda</a>

          <!-- Navigation principale : liens visibles selon l'état d'authentification et le rôle -->
          <nav class="flex flex-wrap items-center gap-3 text-sm text-slate-700">
            <a routerLink="/" class="rounded-full px-4 py-2 transition hover:bg-slate-100">Accueil</a>
            <!-- Liens visibles uniquement si non connecté -->
            <a routerLink="/auth/login" *ngIf="!auth.isAuthenticated" class="rounded-full px-4 py-2 transition hover:bg-slate-100">Connexion</a>
            <a routerLink="/auth/register" *ngIf="!auth.isAuthenticated" class="rounded-full px-4 py-2 transition hover:bg-slate-100">Inscription</a>
            <!-- Liens de dashboard selon le rôle de l'utilisateur connecté -->
            <a routerLink="/student" *ngIf="auth.isAuthenticated && auth.profile()?.role === 'student'" class="rounded-full px-4 py-2 transition hover:bg-slate-100">Étudiant</a>
            <a routerLink="/teacher" *ngIf="auth.isAuthenticated && auth.profile()?.role === 'teacher'" class="rounded-full px-4 py-2 transition hover:bg-slate-100">Enseignant</a>
            <a routerLink="/admin" *ngIf="auth.isAuthenticated && auth.profile()?.role === 'admin'" class="rounded-full px-4 py-2 transition hover:bg-slate-100">Admin</a>
          </nav>

          <!-- Zone utilisateur : profil + déconnexion si connecté, bouton connexion sinon -->
          <div *ngIf="auth.isAuthenticated; else guestActions" class="flex items-center gap-4">
            <div class="text-sm text-slate-600">
              <p class="font-medium text-slate-900">{{ auth.profile()?.firstName }} {{ auth.profile()?.lastName }}</p>
              <p class="text-xs uppercase tracking-[0.24em] text-slate-500">{{ roleLabel() }}</p>
            </div>
            <button (click)="logout()" class="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700">Déconnexion</button>
          </div>
          <ng-template #guestActions>
            <a routerLink="/auth/login" class="rounded-2xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700">Se connecter</a>
          </ng-template>
        </div>
      </header>

      <!-- Point de rendu des routes — chaque page est injectée ici -->
      <main>
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styleUrls: ['./app.css'],
})
export class App implements OnInit {
  constructor(
    public readonly auth: Auth,
    private router: Router,
  ) {}

  /**
   * Au démarrage, charge le profil utilisateur si un token est déjà présent en localStorage.
   * Permet de restaurer l'état de connexion après un rechargement de la page.
   */
  ngOnInit() {
    if (this.auth.isAuthenticated) {
      void this.auth.ensureProfile();
    }
  }

  /**
   * Retourne le libellé français du rôle de l'utilisateur connecté.
   * Utilisé dans le header pour afficher "Enseignant", "Administrateur" ou "Étudiant".
   */
  roleLabel(): string {
    switch (this.auth.profile()?.role) {
      case 'teacher':
        return 'Enseignant';
      case 'admin':
        return 'Administrateur';
      default:
        return 'Étudiant';
    }
  }

  /** Déconnecte l'utilisateur et redirige vers la page d'accueil. */
  logout() {
    this.auth.logout();
    void this.router.navigate(['/']);
  }
}
