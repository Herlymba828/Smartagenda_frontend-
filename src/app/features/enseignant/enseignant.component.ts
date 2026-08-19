import { Component, OnInit, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Appointment, Availability, Rendezvous } from '../../core/services/rendezvous.js';
import { Notification, Notifications } from '../../core/services/notifications.js';
import { Auth } from '../../core/services/auth.js';
import { Toasts } from '../../core/services/toast.js';
import { FormatDatePipe } from '../../shared/pipes/format-date.pipe.js';
import { StatusLabelPipe } from '../../shared/pipes/status-label.pipe.js';

/**
 * Tableau de bord enseignant : créneaux publiés, demandes de rendez-vous
 * (confirmation / refus) et notifications.
 */
@Component({
  selector: 'app-enseignant',
  standalone: true,
  imports: [RouterLink, NgFor, NgIf, FormatDatePipe, StatusLabelPipe],
  template: `
    <main class="min-h-screen bg-slate-50 text-slate-900 px-4 py-10 lg:px-8">
      <div class="mx-auto max-w-6xl space-y-8">
        <section class="rounded-[2rem] bg-white p-6 shadow-xl shadow-slate-200 ring-1 ring-slate-200 sm:p-8">
          <div class="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p class="text-sm font-semibold uppercase tracking-[0.24em] text-sky-600">Tableau de bord enseignant</p>
              <h1 class="mt-4 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Bonjour, {{ auth.profile()?.firstName }}</h1>
              <p class="mt-3 text-slate-600">Ajoutez une disponibilité, suivez les demandes de rendez-vous et gérez votre planning facilement.</p>
            </div>
            <a routerLink="/teacher/availability/create" class="inline-flex items-center justify-center rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700">Ajouter un créneau</a>
          </div>
        </section>

        <div *ngIf="error()" class="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
          <span>{{ error() }}</span>
          <button type="button" (click)="refresh()" class="rounded-2xl bg-white px-4 py-2 font-semibold text-red-700 ring-1 ring-red-200 transition hover:bg-red-100">Réessayer</button>
        </div>

        <!-- Squelettes de chargement : conservent la mise en page pendant l'appel API -->
        <section *ngIf="loading()" class="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]" aria-hidden="true">
          <div class="h-64 animate-pulse rounded-[2rem] bg-white shadow-xl shadow-slate-200 ring-1 ring-slate-200"></div>
          <div class="h-64 animate-pulse rounded-[2rem] bg-white shadow-xl shadow-slate-200 ring-1 ring-slate-200"></div>
        </section>

        <section *ngIf="!loading()" class="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
          <article class="rounded-[2rem] bg-white p-6 shadow-xl shadow-slate-200 ring-1 ring-slate-200">
            <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p class="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Disponibilités</p>
                <h2 class="mt-2 text-2xl font-semibold text-slate-900">Mes créneaux</h2>
              </div>
              <div class="flex items-center gap-3">
                <span class="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">{{ availabilities().length }} publiés</span>
                <button type="button" (click)="refresh()" class="rounded-2xl px-3 py-1 text-sm font-semibold text-sky-700 transition hover:bg-sky-50">Actualiser</button>
              </div>
            </div>

            <ul class="space-y-4">
              <li *ngFor="let availability of availabilities()" class="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p class="font-semibold text-slate-900">{{ availability.title || 'Disponibilité' }}</p>
                    <p class="text-sm text-slate-600">{{ availability.startAt | formatDate }} – {{ availability.endAt | formatDate }}</p>
                  </div>
                  <div class="flex items-center gap-3">
                    <span *ngIf="availability.type" class="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-slate-700">{{ availability.type }}</span>
                    <button
                      type="button"
                      (click)="removeAvailability(availability)"
                      [disabled]="pendingAvailabilityId() === availability.id"
                      class="rounded-2xl border border-red-200 px-3 py-1 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {{ pendingAvailabilityId() === availability.id ? 'Suppression...' : 'Supprimer' }}
                    </button>
                  </div>
                </div>
              </li>
              <li *ngIf="!availabilities().length" class="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                <p class="text-slate-600">Aucune disponibilité publiée.</p>
                <a routerLink="/teacher/availability/create" class="mt-4 inline-flex rounded-2xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700">Publier un créneau</a>
              </li>
            </ul>
          </article>

          <div class="space-y-6">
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
                  <div class="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      (click)="decide(appointment, 'confirmed')"
                      [disabled]="pendingAppointmentId() === appointment.id"
                      class="rounded-2xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Confirmer
                    </button>
                    <button
                      type="button"
                      (click)="decide(appointment, 'cancelled')"
                      [disabled]="pendingAppointmentId() === appointment.id"
                      class="rounded-2xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Refuser
                    </button>
                  </div>
                </li>
                <li *ngIf="!appointments().length" class="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-slate-600">Aucune demande de rendez-vous en attente.</li>
              </ul>
            </article>

            <article class="rounded-[2rem] bg-white p-6 shadow-xl shadow-slate-200 ring-1 ring-slate-200">
              <div class="mb-6">
                <p class="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Notifications</p>
                <h2 class="mt-2 text-2xl font-semibold text-slate-900">Dernières alertes</h2>
              </div>
              <ul class="space-y-4">
                <li
                  *ngFor="let notification of notifications()"
                  class="rounded-3xl border p-4"
                  [class.border-sky-200]="!notification.read"
                  [class.bg-sky-50]="!notification.read"
                  [class.border-slate-200]="notification.read"
                  [class.bg-slate-50]="notification.read"
                >
                  <div class="flex items-start justify-between gap-3">
                    <p class="font-semibold text-slate-900">{{ notification.title }}</p>
                    <span *ngIf="!notification.read" class="rounded-full bg-sky-600 px-2 py-0.5 text-xs font-semibold text-white">Nouveau</span>
                  </div>
                  <p class="mt-1 text-sm text-slate-600">{{ notification.message }}</p>
                  <button
                    *ngIf="!notification.read"
                    type="button"
                    (click)="markRead(notification)"
                    class="mt-3 text-sm font-semibold text-sky-700 transition hover:text-sky-900"
                  >
                    Marquer comme lue
                  </button>
                </li>
                <li *ngIf="!notifications().length" class="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-slate-600">Aucune notification pour le moment.</li>
              </ul>
            </article>
          </div>
        </section>
      </div>
    </main>
  `,
})
export class EnseignantComponent implements OnInit {
  readonly availabilities = signal<Availability[]>([]);
  readonly appointments = signal<Appointment[]>([]);
  readonly notifications = signal<Notification[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  /** Éléments dont une action est en cours, pour désactiver leurs boutons. */
  readonly pendingAppointmentId = signal<number | null>(null);
  readonly pendingAvailabilityId = signal<number | null>(null);

  constructor(
    public readonly auth: Auth,
    private rendezvous: Rendezvous,
    private notificationsService: Notifications,
    private toasts: Toasts,
  ) {}

  ngOnInit() {
    void this.loadData();
  }

  /** Recharge créneaux, demandes et notifications. */
  refresh() {
    void this.loadData();
  }

  /** Confirme ou refuse une demande de rendez-vous ; l'étudiant est notifié. */
  async decide(appointment: Appointment, status: 'confirmed' | 'cancelled') {
    this.pendingAppointmentId.set(appointment.id);
    try {
      await this.rendezvous.updateAppointmentStatus(appointment.id, status);
      this.appointments.update((items) => items.filter((item) => item.id !== appointment.id));
      this.toasts.success(
        status === 'confirmed' ? 'Rendez-vous confirmé.' : 'Rendez-vous refusé.',
      );
    } catch {
      this.toasts.error('Impossible de mettre à jour ce rendez-vous.');
    } finally {
      this.pendingAppointmentId.set(null);
    }
  }

  /** Supprime un créneau publié. */
  async removeAvailability(availability: Availability) {
    this.pendingAvailabilityId.set(availability.id);
    try {
      await this.rendezvous.deleteAvailability(availability.id);
      this.availabilities.update((items) => items.filter((item) => item.id !== availability.id));
      this.toasts.success('Créneau supprimé.');
    } catch {
      this.toasts.error('Impossible de supprimer ce créneau.');
    } finally {
      this.pendingAvailabilityId.set(null);
    }
  }

  /** Marque une notification comme lue. */
  async markRead(notification: Notification) {
    try {
      await this.notificationsService.markRead(notification.id);
      this.notifications.update((items) =>
        items.map((item) => (item.id === notification.id ? { ...item, read: true } : item)),
      );
    } catch {
      this.toasts.error('Impossible de marquer cette notification comme lue.');
    }
  }

  private async loadData() {
    this.loading.set(true);
    this.error.set(null);

    try {
      const profile = await this.auth.ensureProfile();
      const [allAvailabilities, appointments, notifications] = await Promise.all([
        this.rendezvous.listAvailabilities(),
        this.rendezvous.listAppointments(),
        this.notificationsService.listNotifications(),
      ]);

      // Les créneaux sont visibles par tous : seuls les siens concernent ce tableau de bord.
      this.availabilities.set(
        allAvailabilities.filter((availability) => availability.owner.id === profile.id),
      );
      this.appointments.set(
        appointments.filter((appointment) => appointment.status === 'pending'),
      );
      this.notifications.set(notifications);
    } catch {
      this.error.set('Impossible de charger vos données.');
    } finally {
      this.loading.set(false);
    }
  }
}
