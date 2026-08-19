import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { Api } from './api.js';

/** Représentation d'une notification retournée par l'API. */
export interface Notification {
  id: number;
  title: string;
  message: string;
  /** Indique si la notification a déjà été lue par l'utilisateur. */
  read: boolean;
  /** Date d'envoi de la notification (ISO 8601). */
  sentAt: string;
}

/**
 * Service de gestion des notifications.
 *
 * Fournit les opérations de lecture et de marquage des notifications
 * de l'utilisateur connecté. Tous les endpoints requièrent un token JWT.
 */
@Injectable({
  providedIn: 'root',
})
export class Notifications {
  constructor(private http: HttpClient, private api: Api) {}

  /** Récupère toutes les notifications de l'utilisateur connecté (GET /notifications). */
  listNotifications(): Promise<Notification[]> {
    return firstValueFrom(
      this.http.get<Notification[]>(`${this.api.baseUrl}/notifications`),
    );
  }

  /** Récupère une notification par son identifiant (GET /notifications/:id). */
  getNotification(id: number): Promise<Notification> {
    return firstValueFrom(
      this.http.get<Notification>(`${this.api.baseUrl}/notifications/${id}`),
    );
  }

  /**
   * Marque une notification comme lue (PATCH /notifications/:id/read).
   * @param id - Identifiant de la notification à marquer.
   * @returns La notification mise à jour avec read = true.
   */
  markRead(id: number): Promise<Notification> {
    return firstValueFrom(
      this.http.patch<Notification>(
        `${this.api.baseUrl}/notifications/${id}/read`,
        null,
      ),
    );
  }
}
