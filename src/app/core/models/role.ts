/**
 * Rôle technique d'un compte : il décrit uniquement le comportement système
 * (réserver vs publier des créneaux), jamais le métier de la personne.
 * Le métier est porté par le champ `profession`, purement descriptif.
 *
 * Les valeurs 'student', 'teacher' et 'utilisateur' sont héritées de l'ancien
 * modèle académique : elles restent acceptées tant que des comptes les portent.
 */
export type UserRole =
  | 'client'
  | 'prestataire'
  | 'admin'
  | 'student'
  | 'teacher'
  | 'utilisateur';

/** Rôles techniques proposés à l'inscription et à la complétion de profil. */
export const SELF_SERVICE_ROLES: readonly UserRole[] = ['client', 'prestataire'];

/** Un prestataire publie ses créneaux et traite les demandes reçues. */
export const isProviderRole = (role: UserRole): boolean =>
  role === 'prestataire' || role === 'teacher';

/** Un client réserve des créneaux mais n'en publie pas. */
export const isClientRole = (role: UserRole): boolean =>
  role === 'client' || role === 'student';

/** Libellé affichable d'un rôle technique. */
export const roleLabel = (role: UserRole): string => {
  if (isProviderRole(role)) {
    return 'Prestataire';
  }
  if (isClientRole(role)) {
    return 'Client';
  }
  return role === 'admin' ? 'Administrateur' : 'Profil à compléter';
};
