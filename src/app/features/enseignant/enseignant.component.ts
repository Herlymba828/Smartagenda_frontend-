import { Component, OnInit, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Appointment, Availability, Rendezvous } from '../../core/services/rendezvous.js';
import { Auth } from '../../core/services/auth.js';
import { FormatDatePipe } from '../../shared/pipes/format-date.pipe.js';
import { StatusLabelPipe } from '../../shared/pipes/status-label.pipe.js';

@Component({
  selector: 'app-enseignant',
  standalone: true,
  imports: [RouterLink, NgFor, NgIf, FormatDatePipe, StatusLabelPipe],
  template: `
    <main class="min-h-screen bg-slate-50 text-slate-900 px-4 py-10 lg:px-8">
      <div class="mx-auto max-w-6xl space-y-8">
        <section class="rounded-[2rem] bg-white p-8 shadow-xl shadow-slate-200 ring-1 ring-slate-200">
          <div class="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p class="text-sm font-semibold uppercase tracking-[0.24em] text-sky-600">Tableau de bord enseignant</p>
              <h1 class="mt-4 text-3xl font-semibold tracking-tight text-slate-900">Bonjour, {{ auth.profile()?.firstName }}</h1>
              <p class="mt-3 text-slate-600">Ajoutez une disponibilité, suivez les demandes de rendez-vous et gérez votre planning facilement.</p>
            </div>
            <a routerLink="/teacher/availability/create" class="inline-flex items-center justify-center rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700">Ajouter un créneau</a>
          </div>
        </section>

        <div *ngIf="error()" class="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{{ error() }}</div>

        <section *ngIf="!loading()" class="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
          <article class="rounded-[2rem] bg-white p-6 shadow-xl shadow-slate-200 ring-1 ring-slate-200">
            <div class="mb-6 flex items-center justify-between">
              <div>
                <p class="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Disponibilités</p>
                <h2 class="mt-2 text-2xl font-semibold text-slate-900">Mes créneaux</h2>
              </div>
              <span class="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">{{ availabilities().length }} publiés</span>
            </div>

            <ul class="space-y-4">
              <li *ngFor="let availability of availabilities()" class="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <div class="flex items-center justify-between gap-4">
                  <div>
                    <p class="font-semibold text-slate-900">{{ availability.title || 'Disponibilité' }}</p>
                    <p class="text-sm text-slate-600">{{ availability.startAt | formatDate }} – {{ availability.endAt | formatDate }}</p>
                  </div>
                  <span class="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-slate-700">{{ availability.type }}</span>
                </div>
              </li>
              <li *ngIf="!availabilities().length" class="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-slate-600">Aucune disponibilité publiée.</li>
            </ul>
          </article>

          <article class="rounded-[2rem] bg-white p-6 shadow-xl shadow-slate-200 ring-1 ring-slate-200">
            <div class="mb-6">
              <p class="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Demandes</p>
              <h2 class="mt-2 text-2xl font-semibold text-slate-900">Rendez-vous en attente</h2>
            </div>
            <ul class="space-y-4">
              <li *ngFor="let appointment of appointments()" class="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <p class="font-semibold text-slate-900">{{ appointment.subject }}</p>
                <p class="mt-1 text-sm text-slate-600">
                  {{ appointment.startAt | formatDate }} — {{ appointment.student.firstName }} {{ appointment.student.lastName || '' }}
                </p>
                <p class="mt-1 text-xs font-semibold uppercase tracking-[0.24em] text-amber-700">{{ appointment.status | statusLabel }}</p>
              </li>
              <li *ngIf="!appointments().length" class="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-slate-600">Aucune demande de rendez-vous en attente.</li>
            </ul>
          </article>
        </section>

        <p *ngIf="loading()" class="text-center text-slate-600">Chargement...</p>
      </div>
    </main>
  `,
})
export class EnseignantComponent implements OnInit {
  readonly availabilities = signal<Availability[]>([]);
  readonly appointments = signal<Appointment[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  constructor(
    public readonly auth: Auth,
    private rendezvous: Rendezvous,
  ) {}

  ngOnInit() {
    void this.loadData();
  }

  private async loadData() {
    this.loading.set(true);
    this.error.set(null);

    try {
      const profile = await this.auth.ensureProfile();
      const [allAvailabilities, allAppointments] = await Promise.all([
        this.rendezvous.listAvailabilities(),
        this.rendezvous.listAppointments(),
      ]);

      this.availabilities.set(
        allAvailabilities.filter((availability) => availability.owner.id === profile.id),
      );
      this.appointments.set(
        allAppointments.filter(
          (appointment) =>
            appointment.teacher.id === profile.id &&
            appointment.status === 'pending',
        ),
      );
    } catch {
      this.error.set('Impossible de charger vos données.');
    } finally {
      this.loading.set(false);
    }
  }
}
