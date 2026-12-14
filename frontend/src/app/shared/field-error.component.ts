import { Component, input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

/** Displays the first validation error of a reactive-form control, once the user has touched it. */
@Component({
  selector: 'app-field-error',
  standalone: true,
  template: `
    @if (message(); as text) {
      <small class="field-error">{{ text }}</small>
    }
  `,
  styles: `.field-error { color: #b42318; font-size: 0.8rem; }`,
})
export class FieldErrorComponent {
  readonly control = input.required<AbstractControl | null>();

  message(): string | null {
    const control = this.control();
    if (!control || !control.errors || !(control.touched || control.dirty)) return null;
    const errors = control.errors;
    if (errors['required']) return 'Ce champ est obligatoire.';
    if (errors['email']) return 'Adresse e-mail invalide.';
    if (errors['maxlength']) return `${errors['maxlength'].requiredLength} caractères maximum.`;
    if (errors['min']) return 'La valeur doit être positive.';
    if (errors['pattern']) return 'Format invalide.';
    if (errors['server']) return errors['server'];
    return 'Valeur invalide.';
  }
}
