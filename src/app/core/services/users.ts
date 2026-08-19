import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { Api } from './api.js';
import { UserRole } from '../models/role.js';

/** Données nécessaires à la création d'un utilisateur (POST /users). */
export interface CreateUserDto {
  email: string;
  password: string;
  firstName: string;
  lastName?: string;
  /** Rôle technique attribué à la création — détermine les accès de l'utilisateur. */
  role: UserRole;
  /** Profession déclarée, descriptive. */
  profession?: string;
}

/** Représentation d'un utilisateur retournée par l'API (sans mot de passe). */
export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName?: string;
  role: UserRole;
  profession?: string;
}

/**
 * Service de gestion des utilisateurs.
 *
 * Fournit les opérations CRUD sur les utilisateurs via l'API backend.
 * Les endpoints GET sont protégés par JWT (injecté par authInterceptor).
 */
@Injectable({
  providedIn: 'root',
})
export class Users {
  constructor(private http: HttpClient, private api: Api) {}

  /**
   * Crée un nouvel utilisateur (POST /users).
   * Endpoint public — ne nécessite pas de token (utilisé à l'inscription).
   */
  createUser(dto: CreateUserDto): Promise<User> {
    return firstValueFrom(
      this.http.post<User>(`${this.api.baseUrl}/users`, dto),
    );
  }

  /**
   * Récupère la liste complète des utilisateurs (GET /users).
   * Requiert un token JWT valide.
   */
  listUsers(): Promise<User[]> {
    return firstValueFrom(
      this.http.get<User[]>(`${this.api.baseUrl}/users`),
    );
  }

  /**
   * Récupère le profil de l'utilisateur actuellement connecté (GET /users/me).
   * Requiert un token JWT valide.
   */
  getCurrentUser(): Promise<User> {
    return firstValueFrom(
      this.http.get<User>(`${this.api.baseUrl}/users/me`),
    );
  }
}
