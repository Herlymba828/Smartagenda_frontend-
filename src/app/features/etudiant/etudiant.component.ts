import { Component, OnInit, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Appointment, Rendezvous } from '../../core/services/rendezvous.js';
import { Notification, Notifications } from '../../core/services/notifications.js';
import { Auth } from '../../core/services/auth.js';
import { FormatDatePipe } from '../../shared/pipes/format-date.pipe.js';
import { StatusLabelPipe } from '../../shared/pipes/status-label.pipe.js';

@Component({
  selector: 'app-etudiant',
  standalone: true,
  imports: [RouterLink, NgFor, NgIf, FormatDatePipe, StatusLabelPipe],
  template: `
    <main class="min-h-screen bg-slate-50 text-slate-900 px-4 py-10 lg:px-8">
      <div class="mx-auto max-w-6xl space-y-8">
        <section class="rounded-[2rem] bg-white p-8 shadow-xl shadow-slate-200 ring-1 ring-slate-200">
          <div class="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p class="text-sm font-semibold uppercase tracking-[0.24em] text-sky-600">Tableau de bord étudiant</p>
              <h1 class="mt-4 text-3xl font-semibold tracking-tight text-slate-900">Bienvenue, {{ auth.profile()?.firstName }}</h1>
              <p class="mt-3 text-slate-600">Consultez vos prochains rendez-vous, explorez les disponibilités et restez à jour avec vos notifications.</p>
            </div>
            <a routerLink="/student/appointment/create" class="inline-flex items-center justify-center rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700">Créer un rendez-vous</a>
          </div>
        </section>

        <div *ngIf="error()" class="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{{ error() }}</div>

        <section *ngIf="!loading()" class="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
          <article class="rounded-[2rem] bg-white p-6 shadow-xl shadow-slate-200 ring-1 ring-slate-200">
            <div class="mb-6 flex items-center justify-between">
              <div>
                <p class="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Prochains rendez-vous</p>
                <h2 class="mt-2 text-2xl font-semibold text-slate-900">Agenda</h2>
              </div>
              <span class="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">{{ appointments().length }} à venir</span>
            </div>

            <ul class="space-y-4">
              <li *ngFor="let appointment of appointments()" class="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <div class="flex items-center justify-between gap-4">
                  <div>
                    <p class="font-semibold text-slate-900">{{ appointment.subject }}</p>
                    <p class="text-sm text-slate-600">
                      {{ appointment.startAt | formatDate }} • {{ appointment.teacher.firstName }} {{ appointment.teacher.lastName || '' }}
                    </p>
                    <p class="mt-1 text-sm text-slate-500">{{ appointment.description || 'Aucune description' }}</p>
                  </div>
                  <span class="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">{{ appointment.status | statusLabel }}</span>
                </div>
              </li>
              <li *ngIf="!appointments().length" class="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-slate-600">Aucun rendez-vous prévu.</li>
            </ul>
          </article>

          <article class="rounded-[2rem] bg-white p-6 shadow-xl shadow-slate-200 ring-1 ring-slate-200">
            <div class="mb-6">
              <p class="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Notifications</p>
              <h2 class="mt-2 text-2xl font-semibold text-slate-900">Dernières alertes</h2>
            </div>
            <ul class="space-y-4">
              <li *ngFor="let notification of notifications()" class="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <p class="font-semibold text-slate-900">{{ notification.title }}</p>
                <p class="mt-1 text-sm text-slate-600">{{ notification.message }}</p>
              </li>
              <li *ngIf="!notifications().length" class="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-slate-600">Aucune notification pour le moment.</li>
            </ul>
          </article>
        </section>

        <p *ngIf="loading()" class="text-center text-slate-600">Chargement...</p>
      </div>
    </main>
  `,
})
export class EtudiantComponent implements OnInit {
  readonly appointments = signal<Appointment[]>([]);
  readonly notifications = signal<Notification[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  constructor(
    public readonly auth: Auth,
    private rendezvous: Rendezvous,
    private notificationsService: Notifications,
  ) {}

  ngOnInit() {
    void this.loadData();
  }

  private async loadData() {
    this.loading.set(true);
    this.error.set(null);

    try {
      const profile = await this.auth.ensureProfile();
      const [allAppointments, allNotifications] = await Promise.all([
        this.rendezvous.listAppointments(),
        this.notificationsService.listNotifications(),
      ]);

      this.appointments.set(
        allAppointments.filter(
          (appointment) =>
            appointment.student.id === profile.id &&
            appointment.status !== 'cancelled',
        ),
      );
      this.notifications.set(allNotifications);
    } catch {
      this.error.set('Impossible de charger vos données.');
    } finally {
      this.loading.set(false);
    }
  }
}
