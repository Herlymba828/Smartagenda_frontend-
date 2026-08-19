import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { Api } from './api.js';
import { isProviderRole, UserRole } from '../models/role.js';

/** Réponse retournée par l'endpoint POST /auth/login. */
export interface LoginResponse {
  access_token: string;
}

/** Données envoyées à POST /auth/register. */
export interface RegisterPayload {
  email: string;
  password: string;
  firstName: string;
  lastName?: string;
  /** Rôle technique — l'API n'accepte que 'client' ou 'prestataire'. */
  role: 'client' | 'prestataire';
  /** Profession déclarée, descriptive et obligatoire à l'inscription. */
  profession: string;
}

/** Données envoyées à PATCH /auth/complete-profile. */
export interface CompleteProfilePayload {
  role: 'client' | 'prestataire';
  profession: string;
}

/** Réponse retournée par l'endpoint POST /auth/register. */
export interface RegisterResponse {
  access_token: string;
  user: UserProfile;
}

/** Profil de l'utilisateur connecté, tel que retourné par GET /users/me. */
export interface UserProfile {
  id: number;
  email: string;
  firstName: string;
  lastName?: string;
  /** Rôle technique déterminant les accès et la redirection après connexion. */
  role: UserRole;
  /** Profession déclarée, uniquement descriptive. */
  profession?: string;
  /** Faux tant que le rôle et la profession n'ont pas été renseignés. */
  profileCompleted?: boolean;
}

/**
 * Service d'authentification.
 *
 * Gère le cycle de vie de la session utilisateur :
 * - Stockage du token JWT dans localStorage
 * - Signaux réactifs pour le token et le profil (utilisés dans les templates)
 * - Login, logout, récupération et mise en cache du profil
 *
 * Le token est persisté en localStorage pour survivre aux rechargements de page.
 * L'intercepteur authInterceptor l'injecte automatiquement dans chaque requête HTTP.
 */
@Injectable({
  providedIn: 'root',
})
export class Auth {
  /** Signal contenant le token JWT courant (null si non connecté). */
  readonly token = signal<string | null>(localStorage.getItem('access_token'));

  /** Signal contenant le profil de l'utilisateur connecté (null si non chargé). */
  readonly profile = signal<UserProfile | null>(null);

  constructor(private http: HttpClient, private api: Api) {}

  /** Retourne le token JWT courant ou null. */
  get accessToken(): string | null {
    return this.token();
  }

  /** Indique si un token est présent (utilisateur potentiellement connecté). */
  get isAuthenticated(): boolean {
    return !!this.accessToken;
  }

  /**
   * Retourne la route du dashboard correspondant au rôle de l'utilisateur.
   * Utilisé après connexion et par les guards pour rediriger vers la bonne page.
   */
  getRoleRoute(role: UserProfile['role']): string {
    if (role === 'admin') {
      return '/admin';
    }
    return isProviderRole(role) ? '/teacher' : '/student';
  }

  /**
   * Persiste ou supprime le token JWT dans localStorage et met à jour le signal.
   * @param token - Token à sauvegarder, ou null pour le supprimer.
   */
  private saveToken(token: string | null): void {
    if (token) {
      localStorage.setItem('access_token', token);
    } else {
      localStorage.removeItem('access_token');
    }
    this.token.set(token);
  }

  /**
   * Authentifie l'utilisateur auprès de l'API et stocke le token JWT reçu.
   * @param email - Adresse email de l'utilisateur.
   * @param password - Mot de passe en clair.
   * @returns La réponse contenant l'access_token.
   */
  login(email: string, password: string): Promise<LoginResponse> {
    return firstValueFrom(
      this.http.post<LoginResponse>(`${this.api.baseUrl}/auth/login`, {
        email,
        password,
      }),
    ).then((response) => {
      this.saveToken(response.access_token);
      return response;
    });
  }

  /**
   * Crée un compte via POST /auth/register et ouvre directement la session :
   * l'API renvoie le JWT et le profil, aucun login ni GET /users/me n'est nécessaire.
   * @param payload - Informations du compte, rôle technique et profession inclus.
   */
  register(payload: RegisterPayload): Promise<RegisterResponse> {
    return firstValueFrom(
      this.http.post<RegisterResponse>(
        `${this.api.baseUrl}/auth/register`,
        payload,
      ),
    ).then((response) => {
      this.saveToken(response.access_token);
      this.profile.set(response.user);
      return response;
    });
  }

  /**
   * Renseigne le rôle technique et la profession d'un compte incomplet.
   * L'API renvoie un nouveau JWT car le rôle fait partie du payload du token.
   */
  completeProfile(payload: CompleteProfilePayload): Promise<RegisterResponse> {
    return firstValueFrom(
      this.http.patch<RegisterResponse>(
        `${this.api.baseUrl}/auth/complete-profile`,
        payload,
      ),
    ).then((response) => {
      this.saveToken(response.access_token);
      this.profile.set(response.user);
      return response;
    });
  }

  /**
   * Déconnecte l'utilisateur : supprime le token et vide le profil en cache.
   * Déclenché manuellement ou automatiquement par l'intercepteur sur un 401.
   */
  logout(): void {
    this.saveToken(null);
    this.profile.set(null);
  }

  /**
   * Récupère le profil de l'utilisateur connecté depuis l'API (GET /users/me).
   * Fait toujours un appel HTTP — préférer ensureProfile() pour utiliser le cache.
   */
  getProfile(): Promise<UserProfile> {
    return firstValueFrom(
      this.http.get<UserProfile>(`${this.api.baseUrl}/users/me`),
    );
  }

  /**
   * Retourne le profil en cache si disponible, sinon le récupère depuis l'API.
   * À utiliser dans les guards et les composants pour éviter les appels redondants.
   */
  async ensureProfile(): Promise<UserProfile> {
    const cached = this.profile();
    if (cached) {
      return cached;
    }

    const profile = await this.getProfile();
    this.profile.set(profile);
    return profile;
  }
}
