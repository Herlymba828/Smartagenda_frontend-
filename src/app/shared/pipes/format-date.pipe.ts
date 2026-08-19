import { Pipe, PipeTransform } from '@angular/core';

/**
 * Pipe de formatage de date en français.
 *
 * Transforme une date ISO 8601 (string) ou un objet Date en une chaîne
 * lisible au format français : "19 août 2026 à 14:30".
 *
 * Utilise l'API native Intl.DateTimeFormat pour éviter toute dépendance externe.
 *
 * @example
 * <!-- Dans un template Angular -->
 * {{ appointment.startAt | formatDate }}
 * <!-- Résultat : "19 août 2026, 14:30" -->
 */
@Pipe({
  name: 'formatDate',
  standalone: true,
})
export class FormatDatePipe implements PipeTransform {
  /**
   * @param value - Date à formater : string ISO 8601, objet Date, null ou undefined.
   * @returns La date formatée en français, une chaîne vide si la valeur est absente,
   *          ou la valeur originale en string si la date est invalide.
   */
  transform(value: string | Date | null | undefined): string {
    if (!value) {
      return '';
    }

    const date = typeof value === 'string' ? new Date(value) : value;

    // Retourne la valeur brute si la date ne peut pas être parsée
    if (Number.isNaN(date.getTime())) {
      return String(value);
    }

    return new Intl.DateTimeFormat('fr-FR', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);
  }
}
