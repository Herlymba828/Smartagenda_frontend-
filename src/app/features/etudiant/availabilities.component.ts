import { Component, OnInit, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Availability, Rendezvous } from '../../core/services/rendezvous.js';
import { FormatDatePipe } from '../../shared/pipes/format-date.pipe.js';

/**
 * Liste des créneaux publiés par les enseignants.
 *
 * Chaque créneau renvoie vers le formulaire de rendez-vous pré-rempli
 * (enseignant, début, fin) via les query params.
 */
@Component({
  selector: 'app-student-availabilities',
  standalone: true,
  imports: [RouterLink, NgFor, NgIf, FormatDatePipe],
  template: `
    <main class="min-h-screen bg-slate-50 text-slate-900 px-4 py-10 lg:px-8">
      <div class="mx-auto max-w-5xl space-y-8">
        <section class="rounded-[2rem] bg-white p-6 shadow-xl shadow-slate-200 ring-1 ring-slate-200 sm:p-8">
          <p class="text-sm font-semibold uppercase tracking-[0.24em] text-sky-600">Créneaux disponibles</p>
          <h1 class="mt-4 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Réservez auprès d'un enseignant</h1>
          <p class="mt-3 text-slate-600">Choisissez un créneau publié : le formulaire de rendez-vous sera pré-rempli.</p>
        </section>

        <div *ngIf="error()" class="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
          <span>{{ error() }}</span>
          <button type="button" (click)="refresh()" class="rounded-2xl bg-white px-4 py-2 font-semibold text-red-700 ring-1 ring-red-200 transition hover:bg-red-100">Réessayer</button>
        </div>

        <div *ngIf="loading()" class="grid gap-4 sm:grid-cols-2" aria-hidden="true">
          <div class="h-28 animate-pulse rounded-3xl bg-white ring-1 ring-slate-200"></div>
          <div class="h-28 animate-pulse rounded-3xl bg-white ring-1 ring-slate-200"></div>
        </div>

        <ul *ngIf="!loading()" class="grid gap-4 sm:grid-cols-2">
          <li *ngFor="let availability of availabilities()" class="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <p class="font-semibold text-slate-900">{{ availability.title || 'Disponibilité' }}</p>
              <p class="mt-1 text-sm text-slate-600">{{ availability.startAt | formatDate }} – {{ availability.endAt | formatDate }}</p>
              <p class="mt-1 text-sm text-slate-500">{{ availability.owner.firstName }} {{ availability.owner.lastName || '' }}</p>
            </div>
            <a
              [routerLink]="['/student/appointment/create']"
              [queryParams]="{ teacherId: availability.owner.id, startAt: availability.startAt, endAt: availability.endAt, subject: availability.title }"
              class="inline-flex items-center justify-center rounded-2xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700"
            >
              Réserver ce créneau
            </a>
          </li>

          <li *ngIf="!availabilities().length" class="rounded-3xl border border-dashed border-slate-300 bg-white p-6 text-center sm:col-span-2">
            <p class="text-slate-600">Aucun créneau publié pour le moment.</p>
            <a routerLink="/student" class="mt-4 inline-flex rounded-2xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-200">Retour à mon agenda</a>
          </li>
        </ul>
      </div>
    </main>
  `,
})
export class StudentAvailabilitiesComponent implements OnInit {
  readonly availabilities = signal<Availability[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  constructor(private rendezvous: Rendezvous) {}

  ngOnInit() {
    void this.load();
  }

  /** Recharge la liste des créneaux. */
  refresh() {
    void this.load();
  }

  private async load() {
    this.loading.set(true);
    this.error.set(null);

    try {
      const availabilities = await this.rendezvous.listAvailabilities();
      const now = Date.now();
      this.availabilities.set(
        availabilities
          .filter((availability) => new Date(availability.endAt).getTime() > now)
          .sort((a, b) => a.startAt.localeCompare(b.startAt)),
      );
    } catch {
      this.error.set('Impossible de charger les créneaux disponibles.');
    } finally {
      this.loading.set(false);
    }
  }
}
