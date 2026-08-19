import { Injectable } from '@angular/core';
import { HttpHeaders } from '@angular/common/http';

/**
 * Service de configuration de l'API.
 *
 * Centralise l'URL de base de l'API backend et la construction des headers HTTP.
 * Le chemin `/api` est intercepté par le proxy Angular (proxy.conf.json) qui le
 * redirige vers le serveur NestJS en développement, et vers le backend Docker en production.
 */
@Injectable({
  providedIn: 'root',
})
export class Api {
  /** URL de base préfixée sur toutes les requêtes HTTP vers le backend. */
  readonly baseUrl = '/api';

  /**
   * Construit les headers HTTP standards pour les requêtes JSON.
   * @param token - Token JWT optionnel à inclure dans le header Authorization.
   * @returns HttpHeaders avec Content-Type et, si fourni, Authorization Bearer.
   */
  getHeaders(token?: string): HttpHeaders {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }
}
