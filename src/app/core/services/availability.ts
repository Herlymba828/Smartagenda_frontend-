import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { Api } from './api.js';
import { User } from './users.js';

/** Représentation complète d'une disponibilité retournée par l'API. */
export interface Availability {
  id: number;
  /** Enseignant propriétaire du créneau. */
  owner: User;
  startAt: string;  // ISO 8601
  endAt: string;    // ISO 8601
  title?: string;
  type?: string;
}

/** Données nécessaires à la création d'une disponibilité (POST /availabilities). */
export interface CreateAvailabilityDto {
  ownerId: number;
  startAt: string;  // ISO 8601
  endAt: string;    // ISO 8601
  title?: string;
  type?: string;
}

/**
 * Service dédié aux disponibilités des enseignants.
 *
 * Utilisé par les composants enseignant pour créer et gérer les créneaux.
 * Tous les endpoints requièrent un token JWT (injecté par authInterceptor).
 *
 * Note : le service Rendezvous expose également ces interfaces et méthodes
 * pour les composants qui gèrent les deux ressources simultanément.
 */
@Injectable({
  providedIn: 'root',
})
export class AvailabilityService {
  constructor(private http: HttpClient, private api: Api) {}

  /** Récupère toutes les disponibilités (GET /availabilities). */
  list(): Promise<Availability[]> {
    return firstValueFrom(
      this.http.get<Availability[]>(`${this.api.baseUrl}/availabilities`),
    );
  }

  /** Récupère une disponibilité par son identifiant (GET /availabilities/:id). */
  get(id: number): Promise<Availability> {
    return firstValueFrom(
      this.http.get<Availability>(`${this.api.baseUrl}/availabilities/${id}`),
    );
  }

  /** Crée une nouvelle disponibilité (POST /availabilities). */
  create(dto: CreateAvailabilityDto): Promise<Availability> {
    return firstValueFrom(
      this.http.post<Availability>(`${this.api.baseUrl}/availabilities`, dto),
    );
  }

  /** Supprime une disponibilité par son identifiant (DELETE /availabilities/:id). */
  delete(id: number): Promise<void> {
    return firstValueFrom(
      this.http.delete<void>(`${this.api.baseUrl}/availabilities/${id}`),
    );
  }
}
