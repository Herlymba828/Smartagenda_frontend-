import { Pipe, PipeTransform } from '@angular/core';

/**
 * Correspondance entre les statuts API (anglais) et leurs libellés français.
 * Centralisé ici pour faciliter l'ajout de nouveaux statuts ou la traduction.
 */
const STATUS_LABELS: Record<string, string> = {
  pending: 'En attente',
  confirmed: 'Confirmé',
  cancelled: 'Annulé',
};

/**
 * Pipe de traduction des statuts de rendez-vous.
 *
 * Convertit le statut technique retourné par l'API (ex: 'pending')
 * en libellé lisible en français (ex: 'En attente').
 *
 * Si le statut n'est pas reconnu, retourne la valeur brute.
 *
 * @example
 * <!-- Dans un template Angular -->
 * {{ appointment.status | statusLabel }}
 * <!-- 'pending' → 'En attente' | 'confirmed' → 'Confirmé' -->
 */
@Pipe({
  name: 'statusLabel',
  standalone: true,
})
export class StatusLabelPipe implements PipeTransform {
  /**
   * @param value - Statut à traduire (ex: 'pending', 'confirmed', 'cancelled').
   * @returns Le libellé français correspondant, ou une chaîne vide si null/undefined,
   *          ou la valeur brute si le statut n'est pas référencé.
   */
  transform(value: string | null | undefined): string {
    if (!value) {
      return '';
    }
    return STATUS_LABELS[value] ?? value;
  }
}
