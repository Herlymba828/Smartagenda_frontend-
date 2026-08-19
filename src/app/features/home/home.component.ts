import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterModule],
  template: `
    <main class="bg-slate-50 text-slate-900">
      <section class="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div class="grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div class="space-y-6">
            <span class="inline-flex rounded-full bg-sky-100 px-4 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-sky-700">SmartAgenda</span>
            <h1 class="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">Organisez vos rendez-vous étudiants et enseignants sans effort.</h1>
            <p class="max-w-2xl text-lg leading-8 text-slate-600">Un tableau de bord simple, une gestion des disponibilités fluide, et un suivi clair des notifications pour rester à jour.</p>
            <div class="flex flex-col gap-4 sm:flex-row">
              <a routerLink="/auth/login" class="inline-flex items-center justify-center rounded-2xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700">Connexion</a>
              <a routerLink="/auth/register" class="inline-flex items-center justify-center rounded-2xl border border-slate-900 bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100">Créer un compte</a>
            </div>
          </div>

          <div class="rounded-[2rem] bg-white p-8 shadow-xl shadow-slate-200 ring-1 ring-slate-200">
            <div class="space-y-6">
              <div class="rounded-3xl bg-slate-900/95 p-6 text-white">
                <p class="text-sm uppercase tracking-[0.24em] text-sky-300">Tableau de bord</p>
                <h2 class="mt-4 text-2xl font-semibold">Suivi intelligent</h2>
                <p class="mt-3 text-slate-200">Consultez les rendez-vous, notifications et disponibilités en un coup d'œil.</p>
              </div>
              <div class="grid gap-4 sm:grid-cols-2">
                <article class="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                  <p class="text-sm font-semibold text-slate-700">Étudiant</p>
                  <p class="mt-3 text-sm text-slate-600">Accédez à vos rendez-vous et notifications.</p>
                </article>
                <article class="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                  <p class="text-sm font-semibold text-slate-700">Enseignant</p>
                  <p class="mt-3 text-sm text-slate-600">Gérez vos créneaux et votre agenda.</p>
                </article>
                <article class="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                  <p class="text-sm font-semibold text-slate-700">Administrateur</p>
                  <p class="mt-3 text-sm text-slate-600">Pilotez les utilisateurs et les accès.</p>
                </article>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  `,
})
export class HomeComponent {}
