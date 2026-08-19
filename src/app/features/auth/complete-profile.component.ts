import { Component, signal } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';

import { Auth } from '../../core/services/auth.js';

/**
 * Écran « Complétez votre profil ».
 *
 * Destiné aux comptes créés avant l'introduction du rôle technique et de la
 * profession : tant qu'ils ne sont pas renseignés, l'API refuse les routes
 * métier (403 PROFILE_INCOMPLETE) et le guard de navigation renvoie ici.
 */
@Component({
  selector: 'app-complete-profile',
  standalone: true,
  imports: [FormsModule, NgIf],
  template: `
    <main class="min-h-screen bg-slate-50 text-slate-900 px-4 py-10 lg:px-8">
      <div class="mx-auto max-w-2xl rounded-3xl bg-white/95 p-8 shadow-xl shadow-slate-200 ring-1 ring-slate-200 sm:p-10">
        <div class="mb-10 text-center">
          <span class="inline-flex rounded-full bg-amber-100 px-4 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-amber-700">Profil incomplet</span>
          <h1 class="mt-6 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">Complétez votre profil.</h1>
          <p class="mt-4 text-slate-600">
            Indiquez si vous réservez des rendez-vous ou si vous en proposez, puis votre profession.
            Ces informations sont nécessaires pour accéder à votre agenda.
          </p>
        </div>

        <form #profileForm="ngForm" (ngSubmit)="submit(profileForm)" class="space-y-6">
          <fieldset class="space-y-3">
            <legend class="text-sm font-medium text-slate-700">Comment utilisez-vous SmartAgenda ?</legend>

            <label class="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 transition hover:border-emerald-300">
              <input type="radio" name="role" value="client" [(ngModel)]="role" required class="mt-1 h-4 w-4 text-emerald-600" />
              <span>
                <span class="block text-sm font-semibold text-slate-900">Je réserve des rendez-vous</span>
                <span class="block text-sm text-slate-600">Client : vous réservez les créneaux publiés par les prestataires.</span>
              </span>
            </label>

            <label class="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 transition hover:border-emerald-300">
              <input type="radio" name="role" value="prestataire" [(ngModel)]="role" required class="mt-1 h-4 w-4 text-emerald-600" />
              <span>
                <span class="block text-sm font-semibold text-slate-900">Je propose des rendez-vous</span>
                <span class="block text-sm text-slate-600">Prestataire : vous publiez vos créneaux et traitez les demandes reçues.</span>
              </span>
            </label>
          </fieldset>

          <label class="space-y-2 block">
            <span class="text-sm font-medium text-slate-700">Profession</span>
            <input
              name="profession"
              [(ngModel)]="profession"
              required
              maxlength="120"
              placeholder="Médecin, coiffeur, avocat, enseignant, particulier..."
              class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200"
            />
          </label>

          <div *ngIf="error()" class="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{{ error() }}</div>

          <button
            type="submit"
            [disabled]="loading()"
            class="inline-flex w-full items-center justify-center rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {{ loading() ? 'Enregistrement...' : 'Valider mon profil' }}
          </button>
        </form>

        <button
          type="button"
          (click)="logout()"
          class="mt-6 w-full text-center text-sm font-semibold text-slate-500 transition hover:text-slate-700"
        >
          Se déconnecter
        </button>
      </div>
    </main>
  `,
})
export class CompleteProfileComponent {
  role: 'client' | 'prestataire' | null = null;
  profession = '';
  error = signal<string | null>(null);
  loading = signal(false);

  constructor(private auth: Auth, private router: Router) {}

  async submit(form: NgForm) {
    if (form.invalid || !this.role) {
      this.error.set('Choisissez un mode d’utilisation et renseignez votre profession.');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    try {
      const { user } = await this.auth.completeProfile({
        role: this.role,
        profession: this.profession,
      });
      await this.router.navigate([this.auth.getRoleRoute(user.role)]);
    } catch (error: unknown) {
      this.error.set(this.getApiErrorMessage(error));
    } finally {
      this.loading.set(false);
    }
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/auth/login']);
  }

  private getApiErrorMessage(error: unknown): string {
    const message = (error as { error?: { message?: string | string[] } })?.error?.message;
    if (Array.isArray(message)) {
      return message.join(' ');
    }
    return message || 'Impossible d’enregistrer votre profil. Réessayez.';
  }
}
