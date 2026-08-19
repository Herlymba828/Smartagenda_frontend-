import { Component, signal, OnInit } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth, UserProfile } from '../../core/services/auth.js';
import { AvailabilityService } from '../../core/services/availability.js';

@Component({
  selector: 'app-create-availability',
  standalone: true,
  imports: [FormsModule, NgIf, RouterLink],
  template: `
    <main class="min-h-screen bg-slate-50 text-slate-900 px-4 py-10 lg:px-8">
      <div class="mx-auto max-w-4xl space-y-8">
        <section class="rounded-[2rem] bg-white p-8 shadow-xl shadow-slate-200 ring-1 ring-slate-200">
          <div class="mb-8">
            <p class="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Nouvelle disponibilité</p>
            <h1 class="mt-3 text-3xl font-semibold text-slate-900">Publiez un créneau disponible</h1>
            <p class="mt-2 text-slate-600">Choisissez la période, précisez le titre et rendez votre créneau visible aux étudiants.</p>
          </div>

          <form #availabilityForm="ngForm" (ngSubmit)="submit(availabilityForm)" class="space-y-6">
            <div class="grid gap-4 sm:grid-cols-2">
              <label class="space-y-2">
                <span class="text-sm font-medium text-slate-700">Titre</span>
                <input
                  name="title"
                  [(ngModel)]="title"
                  required
                  class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200"
                />
              </label>

              <label class="space-y-2">
                <span class="text-sm font-medium text-slate-700">Type</span>
                <select
                  name="type"
                  [(ngModel)]="type"
                  required
                  class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200"
                >
                  <option value="standard">Standard</option>
                  <option value="remplacement">Remplacement</option>
                </select>
              </label>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <label class="space-y-2">
                <span class="text-sm font-medium text-slate-700">Début</span>
                <input
                  name="startAt"
                  type="datetime-local"
                  [(ngModel)]="startAt"
                  required
                  class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200"
                />
              </label>

              <label class="space-y-2">
                <span class="text-sm font-medium text-slate-700">Fin</span>
                <input
                  name="endAt"
                  type="datetime-local"
                  [(ngModel)]="endAt"
                  required
                  class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200"
                />
              </label>
            </div>

            <div *ngIf="error()" class="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{{ error() }}</div>

            <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="submit"
                [disabled]="loading()"
                class="inline-flex w-full items-center justify-center rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {{ loading() ? 'Publication...' : 'Publier la disponibilité' }}
              </button>
              <a routerLink="/teacher" class="inline-flex justify-center rounded-2xl bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-200">Retour</a>
            </div>
          </form>
        </section>
      </div>
    </main>
  `,
})
export class CreateAvailabilityComponent implements OnInit {
  readonly profile = signal<UserProfile | null>(null);
  readonly error = signal<string | null>(null);
  readonly loading = signal(false);

  title = '';
  type = 'standard';
  startAt = '';
  endAt = '';

  constructor(
    private auth: Auth,
    private availability: AvailabilityService,
    private router: Router,
  ) {}

  async ngOnInit() {
    try {
      this.profile.set(await this.auth.ensureProfile());
    } catch {
      this.error.set('Impossible de charger le profil.');
    }
  }

  async submit(form: NgForm) {
    if (form.invalid || !this.profile()) {
      this.error.set('Veuillez renseigner tous les champs obligatoires.');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    try {
      await this.availability.create({
        ownerId: this.profile()!.id,
        startAt: this.startAt,
        endAt: this.endAt,
        title: this.title,
        type: this.type,
      });
      await this.router.navigate(['/teacher']);
    } catch {
      this.error.set('Erreur lors de la publication de la disponibilité.');
    } finally {
      this.loading.set(false);
    }
  }
}
