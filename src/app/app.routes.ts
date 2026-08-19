import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard.js';
import { guestGuard } from './core/guards/guest.guard.js';
import { roleGuard } from './core/guards/role.guard.js';

/**
 * Définition des routes de l'application SmartAgenda.
 *
 * Toutes les routes utilisent le lazy loading (loadComponent) pour ne charger
 * chaque composant que lorsque la route est visitée, réduisant le bundle initial.
 *
 * Stratégie de protection :
 * - authGuard   : vérifie qu'un token JWT est présent (utilisateur connecté)
 * - guestGuard  : redirige vers le dashboard si déjà connecté (pages auth)
 * - roleGuard   : vérifie que le rôle de l'utilisateur est autorisé sur la route
 */
export const routes: Routes = [
  // Page d'accueil publique
  {
    path: '',
    loadComponent: () => import('./features/home/home.component.js').then(m => m.HomeComponent),
  },

  // Routes d'authentification — accessibles uniquement si non connecté (guestGuard)
  {
    path: 'auth',
    children: [
      {
        path: 'login',
        canActivate: [guestGuard],
        loadComponent: () => import('./features/auth/login.component.js').then(m => m.LoginComponent),
      },
      {
        path: 'register',
        canActivate: [guestGuard],
        loadComponent: () => import('./features/auth/register.component.js').then(m => m.RegisterComponent),
      },
    ],
  },

  // Dashboard étudiant — réservé au rôle 'student'
  {
    path: 'student',
    canActivate: [authGuard, roleGuard(['student'])],
    loadComponent: () => import('./features/etudiant/etudiant.component.js').then(m => m.EtudiantComponent),
  },
  // Créneaux publiés par les enseignants, point d'entrée de la réservation
  {
    path: 'student/availabilities',
    canActivate: [authGuard, roleGuard(['student'])],
    loadComponent: () => import('./features/etudiant/availabilities.component.js').then(m => m.StudentAvailabilitiesComponent),
  },
  // Formulaire de création de rendez-vous — réservé au rôle 'student'
  {
    path: 'student/appointment/create',
    canActivate: [authGuard, roleGuard(['student'])],
    loadComponent: () => import('./features/etudiant/create-appointment.component.js').then(m => m.CreateAppointmentComponent),
  },

  // Dashboard enseignant — réservé au rôle 'teacher'
  {
    path: 'teacher',
    canActivate: [authGuard, roleGuard(['teacher'])],
    loadComponent: () => import('./features/enseignant/enseignant.component.js').then(m => m.EnseignantComponent),
  },
  // Formulaire de création de disponibilité — réservé au rôle 'teacher'
  {
    path: 'teacher/availability/create',
    canActivate: [authGuard, roleGuard(['teacher'])],
    loadComponent: () => import('./features/enseignant/create-availability.component.js').then(m => m.CreateAvailabilityComponent),
  },

  // Panel d'administration — réservé au rôle 'admin'
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard(['admin'])],
    loadComponent: () => import('./features/admin/admin.component.js').then(m => m.AdminComponent),
  },

  // Toute route inconnue redirige vers la page d'accueil
  {
    path: '**',
    redirectTo: '',
  },
];
