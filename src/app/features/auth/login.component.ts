import { Component, signal } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../core/services/auth.js';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, NgIf, RouterLink],
  template: `
    <main class="min-h-screen bg-slate-50 text-slate-900 px-4 py-10 lg:px-8">
      <div class="mx-auto max-w-3xl rounded-3xl bg-white/95 p-8 shadow-xl shadow-slate-200 ring-1 ring-slate-200 sm:p-10">
        <div class="mb-10 text-center">
          <span class="inline-flex rounded-full bg-sky-100 px-4 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-sky-700">Connexion</span>
          <h1 class="mt-6 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">Accédez rapidement à votre agenda.</h1>
          <p class="mt-4 text-slate-600">Identifiez-vous pour gérer vos rendez-vous, disponibilités et notifications en toute simplicité.</p>
        </div>

        <form #loginForm="ngForm" (ngSubmit)="submit(loginForm)" class="space-y-6">
          <div class="grid gap-4 sm:grid-cols-2">
            <label class="space-y-2">
              <span class="text-sm font-medium text-slate-700">Adresse email</span>
              <input
                name="email"
                type="email"
                [(ngModel)]="email"
                required
                autocomplete="email"
                class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200"
              />
            </label>

            <label class="space-y-2">
              <span class="text-sm font-medium text-slate-700">Mot de passe</span>
              <input
                name="password"
                type="password"
                [(ngModel)]="password"
                required
                autocomplete="current-password"
                class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200"
              />
            </label>
          </div>

          <div *ngIf="error()" class="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{{ error() }}</div>

          <button
            type="submit"
            [disabled]="loading()"
            class="inline-flex w-full items-center justify-center rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {{ loading() ? 'Connexion...' : 'Se connecter' }}
          </button>
        </form>

        <div class="mt-8 text-center text-sm text-slate-600">
          Nouveau sur SmartAgenda ?
          <a routerLink="/auth/register" class="font-semibold text-sky-600 hover:text-sky-700">Créez un compte</a>
        </div>
      </div>
    </main>
  `,
})
export class LoginComponent {
  email = '';
  password = '';
  error = signal<string | null>(null);
  loading = signal(false);

  constructor(private auth: Auth, private router: Router) {}

  async submit(form: NgForm) {
    if (form.invalid) {
      this.error.set('Veuillez remplir tous les champs.');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    try {
      await this.auth.login(this.email, this.password);
      const profile = await this.auth.ensureProfile();
      await this.router.navigate([this.auth.getRoleRoute(profile.role)]);
    } catch {
      this.error.set('Adresse email ou mot de passe invalide.');
    } finally {
      this.loading.set(false);
    }
  }
}
