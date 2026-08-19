import { Component, OnInit, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';

import { isClientRole, isProviderRole, roleLabel } from './core/models/role.js';
import { Auth } from './core/services/auth.js';
import { Toasts } from './core/services/toast.js';

/**
 * Composant racine de l'application SmartAgenda.
 *
 * Responsabilités :
 * - Affiche le header de navigation global (liens dynamiques selon le rôle et l'état de connexion)
 * - Replie la navigation derrière un bouton menu sur mobile
 * - Affiche la pile de toasts alimentée par les pages
 * - Héberge le <router-outlet> qui rend le composant de la route active
 * - Charge le profil au démarrage si un token est déjà présent (reconnexion après rechargement)
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, NgIf, NgFor],
  template: `
    <div class="min-h-screen bg-slate-50 text-slate-900">
      <header class="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <a routerLink="/" class="text-lg font-semibold tracking-tight text-slate-900">SmartAgenda</a>

          <!-- Bouton d'ouverture du menu, visible uniquement sous le point de rupture md -->
          <button
            type="button"
            (click)="toggleMenu()"
            [attr.aria-expanded]="menuOpen()"
            aria-controls="main-nav"
            aria-label="Ouvrir le menu de navigation"
            class="inline-flex items-center justify-center rounded-2xl border border-slate-200 p-2 text-slate-700 transition hover:bg-slate-100 md:hidden"
          >
            <span class="sr-only">Menu</span>
            <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path *ngIf="!menuOpen()" stroke-linecap="round" d="M4 7h16M4 12h16M4 17h16" />
              <path *ngIf="menuOpen()" stroke-linecap="round" d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>

          <!-- Navigation + zone utilisateur : empilées sur mobile, alignées à partir de md -->
          <div
            id="main-nav"
            [class]="menuOpen() ? '' : 'max-md:hidden'"
            class="absolute inset-x-0 top-full flex flex-col gap-4 border-b border-slate-200 bg-white px-4 py-4 shadow-lg md:static md:flex-row md:items-center md:gap-6 md:border-0 md:bg-transparent md:p-0 md:shadow-none"
          >
            <nav class="flex flex-col gap-1 text-sm text-slate-700 md:flex-row md:items-center md:gap-3">
              <a routerLink="/" class="rounded-full px-4 py-2 transition hover:bg-slate-100">Accueil</a>
              <!-- Liens visibles uniquement si non connecté -->
              <a routerLink="/auth/login" *ngIf="!auth.isAuthenticated" class="rounded-full px-4 py-2 transition hover:bg-slate-100">Connexion</a>
              <a routerLink="/auth/register" *ngIf="!auth.isAuthenticated" class="rounded-full px-4 py-2 transition hover:bg-slate-100">Inscription</a>
              <!-- Liens de dashboard selon le rôle de l'utilisateur connecté -->
              <a routerLink="/student" *ngIf="auth.isAuthenticated && isClient()" class="rounded-full px-4 py-2 transition hover:bg-slate-100">Mon agenda</a>
              <a routerLink="/student/availabilities" *ngIf="auth.isAuthenticated && isClient()" class="rounded-full px-4 py-2 transition hover:bg-slate-100">Créneaux libres</a>
              <a routerLink="/teacher" *ngIf="auth.isAuthenticated && isProvider()" class="rounded-full px-4 py-2 transition hover:bg-slate-100">Mes créneaux</a>
              <a routerLink="/admin" *ngIf="auth.isAuthenticated && auth.profile()?.role === 'admin'" class="rounded-full px-4 py-2 transition hover:bg-slate-100">Admin</a>
            </nav>

            <div *ngIf="auth.isAuthenticated; else guestActions" class="flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
              <div class="text-sm text-slate-600">
                <p class="font-medium text-slate-900">{{ auth.profile()?.firstName }} {{ auth.profile()?.lastName }}</p>
                <p class="text-xs uppercase tracking-[0.24em] text-slate-500">{{ userRoleLabel() }}</p>
                <p *ngIf="auth.profile()?.profession" class="text-xs text-slate-500">{{ auth.profile()?.profession }}</p>
              </div>
              <button (click)="logout()" class="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700">Déconnexion</button>
            </div>
            <ng-template #guestActions>
              <a routerLink="/auth/login" class="rounded-2xl bg-sky-600 px-4 py-2 text-center text-sm font-semibold text-white transition hover:bg-sky-700">Se connecter</a>
            </ng-template>
          </div>
        </div>
      </header>

      <!-- Pile de toasts : confirmations et erreurs des actions d'agenda -->
      <div class="pointer-events-none fixed inset-x-0 top-20 z-30 flex flex-col items-center gap-2 px-4" aria-live="polite">
        <div
          *ngFor="let toast of toasts.items()"
          class="pointer-events-auto flex w-full max-w-md items-start justify-between gap-4 rounded-2xl px-4 py-3 text-sm shadow-lg ring-1"
          [class.bg-emerald-50]="toast.kind === 'success'"
          [class.text-emerald-800]="toast.kind === 'success'"
          [class.ring-emerald-200]="toast.kind === 'success'"
          [class.bg-red-50]="toast.kind === 'error'"
          [class.text-red-700]="toast.kind === 'error'"
          [class.ring-red-200]="toast.kind === 'error'"
        >
          <span>{{ toast.text }}</span>
          <button type="button" (click)="toasts.dismiss(toast.id)" class="font-semibold" aria-label="Fermer la notification">×</button>
        </div>
      </div>

      <!-- Point de rendu des routes — chaque page est injectée ici -->
      <main>
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styleUrls: ['./app.css'],
})
export class App implements OnInit {
  /** État d'ouverture du menu mobile ; sans effet à partir du point de rupture md. */
  readonly menuOpen = signal(false);

  constructor(
    public readonly auth: Auth,
    public readonly toasts: Toasts,
    private router: Router,
  ) {
    // Refermer le menu après une navigation évite qu'il masque la page ouverte.
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => this.menuOpen.set(false));
  }

  /**
   * Au démarrage, charge le profil utilisateur si un token est déjà présent en localStorage.
   * Permet de restaurer l'état de connexion après un rechargement de la page.
   */
  ngOnInit() {
    if (this.auth.isAuthenticated) {
      void this.auth.ensureProfile();
    }
  }

  /** Ouvre ou ferme la navigation sur mobile. */
  toggleMenu() {
    this.menuOpen.update((open) => !open);
  }

  /** Libellé du rôle technique affiché dans le header. */
  userRoleLabel(): string {
    const role = this.auth.profile()?.role;
    return role ? roleLabel(role) : '';
  }

  /** Vrai si l'utilisateur connecté réserve des créneaux. */
  isClient(): boolean {
    const role = this.auth.profile()?.role;
    return !!role && isClientRole(role);
  }

  /** Vrai si l'utilisateur connecté publie des créneaux. */
  isProvider(): boolean {
    const role = this.auth.profile()?.role;
    return !!role && isProviderRole(role);
  }

  /** Déconnecte l'utilisateur et redirige vers la page d'accueil. */
  logout() {
    this.auth.logout();
    void this.router.navigate(['/']);
  }
}
