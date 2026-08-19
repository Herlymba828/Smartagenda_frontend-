import { Component, signal } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../core/services/auth.js';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, NgIf, RouterLink],
  template: `
    <main class="min-h-screen bg-slate-50 text-slate-900 px-4 py-10 lg:px-8">
      <div class="mx-auto max-w-3xl rounded-3xl bg-white/95 p-8 shadow-xl shadow-slate-200 ring-1 ring-slate-200 sm:p-10">
        <div class="mb-10 text-center">
          <span class="inline-flex rounded-full bg-emerald-100 px-4 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">Inscription</span>
          <h1 class="mt-6 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">Rejoignez SmartAgenda aujourd'hui.</h1>
          <p class="mt-4 text-slate-600">Créez un compte pour commencer à gérer vos rendez-vous et disponibilités.</p>
        </div>

        <form #registerForm="ngForm" (ngSubmit)="submit(registerForm)" class="space-y-6">
          <div class="grid gap-4 sm:grid-cols-2">
            <label class="space-y-2">
              <span class="text-sm font-medium text-slate-700">Prénom</span>
              <input
                name="firstName"
                [(ngModel)]="firstName"
                required
                class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200"
              />
            </label>

            <label class="space-y-2">
              <span class="text-sm font-medium text-slate-700">Nom</span>
              <input
                name="lastName"
                [(ngModel)]="lastName"
                class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200"
              />
            </label>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <label class="space-y-2">
              <span class="text-sm font-medium text-slate-700">Adresse email</span>
              <input
                name="email"
                type="email"
                [(ngModel)]="email"
                required
                class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200"
              />
            </label>

            <label class="space-y-2">
              <span class="text-sm font-medium text-slate-700">Mot de passe</span>
              <input
                name="password"
                type="password"
                [(ngModel)]="password"
                required
                minlength="6"
                autocomplete="new-password"
                class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200"
              />
            </label>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <label class="space-y-2">
              <span class="text-sm font-medium text-slate-700">Comment utilisez-vous SmartAgenda ?</span>
              <select
                name="role"
                [(ngModel)]="role"
                required
                class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200"
              >
                <option value="client">Je réserve des rendez-vous (client)</option>
                <option value="prestataire">Je propose des rendez-vous (prestataire)</option>
              </select>
            </label>

            <label class="space-y-2">
              <span class="text-sm font-medium text-slate-700">Profession</span>
              <input
                name="profession"
                [(ngModel)]="profession"
                required
                maxlength="120"
                placeholder="Médecin, coiffeur, avocat, particulier..."
                class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200"
              />
            </label>
          </div>

          <div *ngIf="error()" class="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{{ error() }}</div>

          <button
            type="submit"
            [disabled]="loading()"
            class="inline-flex w-full items-center justify-center rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {{ loading() ? 'Enregistrement...' : 'Créer un compte' }}
          </button>
        </form>

        <div class="mt-8 text-center text-sm text-slate-600">
          Vous avez déjà un compte ?
          <a routerLink="/auth/login" class="font-semibold text-emerald-600 hover:text-emerald-700">Connectez-vous</a>
        </div>
      </div>
    </main>
  `,
})
export class RegisterComponent {
  firstName = '';
  lastName = '';
  email = '';
  password = '';
  role: 'client' | 'prestataire' = 'client';
  profession = '';
  error = signal<string | null>(null);
  loading = signal(false);

  constructor(private auth: Auth, private router: Router) {}

  async submit(form: NgForm) {
    if (form.invalid) {
      this.error.set('Veuillez compléter tous les champs obligatoires.');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    try {
      const { user } = await this.auth.register({
        email: this.email,
        password: this.password,
        firstName: this.firstName,
        ...(this.lastName ? { lastName: this.lastName } : {}),
        role: this.role,
        profession: this.profession,
      });
      await this.router.navigate([this.auth.getRoleRoute(user.role)]);
    } catch (error: unknown) {
      const responseMessage = this.getApiErrorMessage(error);
      this.error.set(responseMessage);
    } finally {
      this.loading.set(false);
    }
  }

  private getApiErrorMessage(error: unknown): string {
    const response = (error as { error?: { message?: string | string[] } })?.error;
    const message = response?.message;
    if (Array.isArray(message)) {
      return message.join(' ');
    }
    return message || 'Impossible de créer le compte. Vérifiez les informations saisies.';
  }
}
