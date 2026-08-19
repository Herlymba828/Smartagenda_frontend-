import { Component, signal, OnInit } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { isProviderRole } from '../../core/models/role.js';
import { Auth, UserProfile } from '../../core/services/auth.js';
import { Rendezvous } from '../../core/services/rendezvous.js';
import { Toasts } from '../../core/services/toast.js';
import { Users, User } from '../../core/services/users.js';

/** Convertit une date ISO en valeur acceptée par <input type="datetime-local">. */
const toLocalInputValue = (iso: string): string => {
  const date = new Date(iso);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};

@Component({
  selector: 'app-create-appointment',
  standalone: true,
  imports: [FormsModule, NgIf, NgFor, RouterLink],
  template: `
    <main class="min-h-screen bg-slate-50 text-slate-900 px-4 py-10 lg:px-8">
      <div class="mx-auto max-w-4xl space-y-8">
        <section class="rounded-[2rem] bg-white p-8 shadow-xl shadow-slate-200 ring-1 ring-slate-200">
          <div class="mb-8">
            <p class="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Nouveau rendez-vous</p>
            <h1 class="mt-3 text-3xl font-semibold text-slate-900">Planifiez votre prochain entretien</h1>
            <p class="mt-2 text-slate-600">Sélectionnez un prestataire et définissez la date, l’heure et le sujet du rendez-vous.</p>
          </div>

          <form #appointmentForm="ngForm" (ngSubmit)="submit(appointmentForm)" class="space-y-6">
            <div class="grid gap-4 sm:grid-cols-2">
              <label class="space-y-2">
                <span class="text-sm font-medium text-slate-700">Prestataire</span>
                <select
                  name="teacherId"
                  [(ngModel)]="teacherId"
                  required
                  class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200"
                >
                  <option value="" disabled>Choisissez un prestataire</option>
                  <option *ngFor="let teacher of teachers()" [value]="teacher.id">{{ teacher.firstName }} {{ teacher.lastName || '' }}{{ teacher.profession ? ' (' + teacher.profession + ')' : '' }} - {{ teacher.email }}</option>
                </select>
              </label>

              <label class="space-y-2">
                <span class="text-sm font-medium text-slate-700">Sujet</span>
                <input
                  name="subject"
                  [(ngModel)]="subject"
                  required
                  class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200"
                />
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

            <label class="space-y-2">
              <span class="text-sm font-medium text-slate-700">Description</span>
              <textarea
                name="description"
                [(ngModel)]="description"
                rows="4"
                class="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200"
              ></textarea>
            </label>

            <label class="inline-flex items-center gap-3 text-sm text-slate-700">
              <input
                type="checkbox"
                name="isVirtual"
                [(ngModel)]="isVirtual"
                class="h-5 w-5 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
              />
              Rendez-vous virtuel
            </label>

            <div *ngIf="error()" class="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{{ error() }}</div>

            <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="submit"
                [disabled]="loading()"
                class="inline-flex w-full items-center justify-center rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {{ loading() ? 'Création...' : 'Créer le rendez-vous' }}
              </button>
              <a routerLink="/student" class="inline-flex justify-center rounded-2xl bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-200">Retour</a>
            </div>
          </form>
        </section>
      </div>
    </main>
  `,
})
export class CreateAppointmentComponent implements OnInit {
  readonly profile = signal<UserProfile | null>(null);
  readonly teachers = signal<User[]>([]);
  readonly error = signal<string | null>(null);
  readonly loading = signal(false);

  teacherId: number | null = null;
  subject = '';
  description = '';
  startAt = '';
  endAt = '';
  isVirtual = false;

  constructor(
    private auth: Auth,
    private rendezvous: Rendezvous,
    private users: Users,
    private router: Router,
    private route: ActivatedRoute,
    private toasts: Toasts,
  ) {}

  async ngOnInit() {
    this.prefillFromAvailability();

    try {
      this.loading.set(true);
      this.profile.set(await this.auth.ensureProfile());
      const allUsers = await this.users.listUsers();
      this.teachers.set(allUsers.filter((user: User) => isProviderRole(user.role)));
    } catch {
      this.error.set('Impossible de charger les prestataires.');
    } finally {
      this.loading.set(false);
    }
  }

  async submit(form: NgForm) {
    if (form.invalid || !this.teacherId || !this.profile()) {
      this.error.set('Veuillez renseigner tous les champs obligatoires.');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    try {
      await this.rendezvous.createAppointment({
        studentId: this.profile()!.id,
        teacherId: this.teacherId,
        startAt: this.startAt,
        endAt: this.endAt,
        subject: this.subject,
        description: this.description,
        isVirtual: this.isVirtual,
      });
      this.toasts.success('Rendez-vous demandé : le prestataire a été notifié.');
      await this.router.navigate(['/student']);
    } catch {
      this.error.set('Erreur lors de la création du rendez-vous.');
    } finally {
      this.loading.set(false);
    }
  }

  /** Reprend le créneau choisi sur la page des disponibilités, s'il y en a un. */
  private prefillFromAvailability() {
    const params = this.route.snapshot.queryParamMap;
    const teacherId = params.get('teacherId');
    const startAt = params.get('startAt');
    const endAt = params.get('endAt');

    if (teacherId) this.teacherId = Number(teacherId);
    if (startAt) this.startAt = toLocalInputValue(startAt);
    if (endAt) this.endAt = toLocalInputValue(endAt);
    this.subject = params.get('subject') || this.subject;
  }
}
