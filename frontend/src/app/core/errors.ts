import { HttpErrorResponse } from '@angular/common/http';
import { FormGroup } from '@angular/forms';

import { ApiError } from './models';

/** Turns an HTTP error into a readable French message. */
export function errorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) return 'Serveur injoignable : vérifiez que le backend est démarré.';
    if (error.status === 403) return "Action réservée à l'administrateur.";
    const body = error.error as Partial<ApiError> | null;
    if (body?.message) return body.message;
  }
  return 'Une erreur inattendue est survenue.';
}

/** Copies server-side validation errors (400) onto the matching form controls. */
export function applyServerErrors(form: FormGroup, error: unknown): void {
  if (!(error instanceof HttpErrorResponse) || error.status !== 400) return;
  const fieldErrors = (error.error as Partial<ApiError> | null)?.fieldErrors ?? {};
  for (const [field, message] of Object.entries(fieldErrors)) {
    form.get(field)?.setErrors({ server: message });
  }
}
