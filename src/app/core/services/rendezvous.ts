import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { Api } from './api.js';
import { User } from './users.js';

/** Données nécessaires à la création d'un rendez-vous (POST /appointments). */
export interface CreateAppointmentDto {
  studentId: number;
  teacherId: number;
  startAt: string;  // ISO 8601
  endAt: string;    // ISO 8601
  subject: string;
  description?: string;
  isVirtual?: boolean;
  status?: string;
}

/** Représentation complète d'un rendez-vous retournée par l'API. */
export interface Appointment {
  id: number;
  student: User;
  teacher: User;
  startAt: string;
  endAt: string;
  subject: string;
  description?: string;
  isVirtual: boolean;
  /** Statut du rendez-vous : 'pending' | 'confirmed' | 'cancelled' */
  status: string;
}

/** Données nécessaires à la création d'une disponibilité (POST /availabilities). */
export interface CreateAvailabilityDto {
  ownerId: number;
  startAt: string;  // ISO 8601
  endAt: string;    // ISO 8601
  title?: string;
  type?: string;
}

/** Représentation complète d'une disponibilité retournée par l'API. */
export interface Availability {
  id: number;
  owner: User;
  startAt: string;
  endAt: string;
  title?: string;
  type?: string;
}

/**
 * Service de gestion des rendez-vous et des disponibilités.
 *
 * Regroupe les appels API pour les deux ressources liées (/appointments et /availabilities).
 * Tous les endpoints requièrent un token JWT (injecté par authInterceptor).
 */
@Injectable({
  providedIn: 'root',
})
export class Rendezvous {
  constructor(private http: HttpClient, private api: Api) {}

  /** Récupère tous les rendez-vous (GET /appointments). */
  listAppointments(): Promise<Appointment[]> {
    return firstValueFrom(
      this.http.get<Appointment[]>(`${this.api.baseUrl}/appointments`),
    );
  }

  /** Récupère un rendez-vous par son identifiant (GET /appointments/:id). */
  getAppointment(id: number): Promise<Appointment> {
    return firstValueFrom(
      this.http.get<Appointment>(`${this.api.baseUrl}/appointments/${id}`),
    );
  }

  /** Crée un nouveau rendez-vous (POST /appointments). */
  createAppointment(dto: CreateAppointmentDto): Promise<Appointment> {
    return firstValueFrom(
      this.http.post<Appointment>(`${this.api.baseUrl}/appointments`, dto),
    );
  }

  /**
   * Confirme ou annule un rendez-vous (PATCH /appointments/:id/status).
   * La confirmation est réservée à l'enseignant du rendez-vous côté backend.
   */
  updateAppointmentStatus(
    id: number,
    status: 'confirmed' | 'cancelled',
  ): Promise<Appointment> {
    return firstValueFrom(
      this.http.patch<Appointment>(
        `${this.api.baseUrl}/appointments/${id}/status`,
        { status },
      ),
    );
  }

  /** Annule/supprime un rendez-vous par son identifiant (DELETE /appointments/:id). */
  deleteAppointment(id: number): Promise<void> {
    return firstValueFrom(
      this.http.delete<void>(`${this.api.baseUrl}/appointments/${id}`),
    );
  }

  /** Récupère toutes les disponibilités (GET /availabilities). */
  listAvailabilities(): Promise<Availability[]> {
    return firstValueFrom(
      this.http.get<Availability[]>(`${this.api.baseUrl}/availabilities`),
    );
  }

  /** Crée une nouvelle disponibilité (POST /availabilities). */
  createAvailability(dto: CreateAvailabilityDto): Promise<Availability> {
    return firstValueFrom(
      this.http.post<Availability>(`${this.api.baseUrl}/availabilities`, dto),
    );
  }

  /** Supprime une disponibilité par son identifiant (DELETE /availabilities/:id). */
  deleteAvailability(id: number): Promise<void> {
    return firstValueFrom(
      this.http.delete<void>(`${this.api.baseUrl}/availabilities/${id}`),
    );
  }
}
