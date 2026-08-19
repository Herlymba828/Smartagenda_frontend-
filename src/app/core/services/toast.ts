import { Injectable, signal } from '@angular/core';

/** Nature du message affiché : détermine la couleur du bandeau. */
export type ToastKind = 'success' | 'error';

/** Message éphémère affiché en haut de l'écran. */
export interface Toast {
  id: number;
  kind: ToastKind;
  text: string;
}

/** Durée d'affichage d'un toast avant disparition automatique (ms). */
const TOAST_DURATION = 4000;

/**
 * Service de notification visuelle des actions utilisateur.
 *
 * Les composants publient un message via success() ou error() ; le composant
 * racine affiche la pile de messages et chaque entrée disparaît seule.
 */
@Injectable({
  providedIn: 'root',
})
export class Toasts {
  readonly items = signal<Toast[]>([]);

  private nextId = 1;

  /** Affiche un message de confirmation. */
  success(text: string) {
    this.push('success', text);
  }

  /** Affiche un message d'erreur. */
  error(text: string) {
    this.push('error', text);
  }

  /** Retire un message avant la fin de son délai (clic sur la croix). */
  dismiss(id: number) {
    this.items.update((items) => items.filter((item) => item.id !== id));
  }

  private push(kind: ToastKind, text: string) {
    const id = this.nextId++;
    this.items.update((items) => [...items, { id, kind, text }]);
    setTimeout(() => this.dismiss(id), TOAST_DURATION);
  }
}
