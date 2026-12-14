import { DeclarationStatus, DeclarationType, FiscalRegime } from './models';

/** French labels shown in the interface (the API uses English enum values). */
export const DECLARATION_TYPE_LABELS: Record<DeclarationType, string> = {
  VAT: 'TVA',
  CORPORATE_TAX: 'Impôt sur les sociétés',
  INCOME_TAX: 'IRPP',
  SOCIAL_SECURITY: 'CNSS',
  ADVANCE_PAYMENT: 'Acompte provisionnel',
};

export const STATUS_LABELS: Record<DeclarationStatus, string> = {
  TO_PREPARE: 'À préparer',
  FILED: 'Déposée',
  PAID: 'Payée',
};

export const REGIME_LABELS: Record<FiscalRegime, string> = {
  REAL: 'Régime réel',
  FLAT_RATE: 'Régime forfaitaire',
};

export function entries<K extends string>(labels: Record<K, string>): { value: K; label: string }[] {
  return (Object.keys(labels) as K[]).map((value) => ({ value, label: labels[value] }));
}
