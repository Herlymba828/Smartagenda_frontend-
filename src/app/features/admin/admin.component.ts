import { Component, OnInit, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { roleLabel } from '../../core/models/role.js';
import { Users, User } from '../../core/services/users.js';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [RouterLink, NgFor, NgIf],
  template: `
    <main class="min-h-screen bg-slate-50 text-slate-900 px-4 py-10 lg:px-8">
      <div class="mx-auto max-w-6xl space-y-8">
        <section class="rounded-[2rem] bg-white p-8 shadow-xl shadow-slate-200 ring-1 ring-slate-200">
          <div class="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p class="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Administration</p>
              <h1 class="mt-4 text-3xl font-semibold tracking-tight text-slate-900">Gestion des utilisateurs et supervision.</h1>
              <p class="mt-3 text-slate-600">Consultez la liste des utilisateurs et contrôlez l'accès à la plateforme.</p>
            </div>
            <a routerLink="/auth/register" class="inline-flex items-center justify-center rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700">Créer un utilisateur</a>
          </div>
        </section>

        <div *ngIf="error()" class="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{{ error() }}</div>

        <section class="rounded-[2rem] bg-white p-6 shadow-xl shadow-slate-200 ring-1 ring-slate-200">
          <div class="mb-6">
            <p class="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Utilisateurs</p>
            <h2 class="mt-2 text-2xl font-semibold text-slate-900">Liste active</h2>
          </div>

          <div class="overflow-hidden rounded-3xl border border-slate-200">
            <table class="min-w-full divide-y divide-slate-200 text-left">
              <thead class="bg-slate-50">
                <tr>
                  <th class="px-6 py-4 text-sm font-semibold text-slate-600">Nom</th>
                  <th class="px-6 py-4 text-sm font-semibold text-slate-600">Email</th>
                  <th class="px-6 py-4 text-sm font-semibold text-slate-600">Rôle</th>
                  <th class="px-6 py-4 text-sm font-semibold text-slate-600">Profession</th>
                  <th class="px-6 py-4 text-sm font-semibold text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200 bg-white">
                <tr *ngFor="let user of users()">
                  <td class="px-6 py-4 text-sm text-slate-900">{{ user.firstName }} {{ user.lastName || '' }}</td>
                  <td class="px-6 py-4 text-sm text-slate-600">{{ user.email }}</td>
                  <td class="px-6 py-4 text-sm text-emerald-700">{{ label(user) }}</td>
                  <td class="px-6 py-4 text-sm text-slate-600">{{ user.profession || '—' }}</td>
                  <td class="px-6 py-4 text-sm text-slate-600">Modifier</td>
                </tr>
                <tr *ngIf="!users().length">
                  <td colspan="5" class="px-6 py-6 text-sm text-slate-600">Aucun utilisateur trouvé.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  `,
})
export class AdminComponent implements OnInit {
  readonly users = signal<User[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  constructor(private usersService: Users) {}

  /** Libellé du rôle technique affiché dans le tableau. */
  label(user: User): string {
    return roleLabel(user.role);
  }

  ngOnInit() {
    this.loadUsers();
  }

  private async loadUsers() {
    this.loading.set(true);
    try {
      this.users.set(await this.usersService.listUsers());
    } catch {
      this.error.set('Impossible de charger la liste des utilisateurs.');
    } finally {
      this.loading.set(false);
    }
  }
}
