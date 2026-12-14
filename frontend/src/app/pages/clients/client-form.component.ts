import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ClientService } from '../../core/api.services';
import { applyServerErrors, errorMessage } from '../../core/errors';
import { REGIME_LABELS, entries } from '../../core/labels';
import { ClientRequest, FiscalRegime } from '../../core/models';
import { FieldErrorComponent } from '../../shared/field-error.component';
import { PageHeaderComponent } from '../../shared/page-header.component';

/** Create and edit form (same component, edit mode when the route has an :id). */
@Component({
  selector: 'app-client-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, PageHeaderComponent, FieldErrorComponent],
  template: `
    <app-page-header [title]="id() ? 'Modifier le client' : 'Nouveau client'" />

    <form class="card form-grid" [formGroup]="form" (ngSubmit)="save()">
      <label class="full">
        Raison sociale *
        <input formControlName="companyName">
        <app-field-error [control]="form.controls.companyName" />
      </label>
      <label>
        Matricule fiscal *
        <input formControlName="taxId" placeholder="1234567A/A/M/000">
        <app-field-error [control]="form.controls.taxId" />
      </label>
      <label>
        Régime fiscal *
        <select formControlName="fiscalRegime">
          @for (option of regimes; track option.value) {
            <option [value]="option.value">{{ option.label }}</option>
          }
        </select>
      </label>
      <label>
        E-mail
        <input type="email" formControlName="email">
        <app-field-error [control]="form.controls.email" />
      </label>
      <label>
        Téléphone
        <input formControlName="phone" placeholder="+216 …">
        <app-field-error [control]="form.controls.phone" />
      </label>
      <label class="full">
        Adresse
        <input formControlName="address">
        <app-field-error [control]="form.controls.address" />
      </label>

      @if (error()) {
        <p class="alert full">{{ error() }}</p>
      }

      <div class="full form-actions">
        <a class="btn btn-ghost" routerLink="/clients">Annuler</a>
        <button type="submit" class="btn btn-primary" [disabled]="saving()">Enregistrer</button>
      </div>
    </form>
  `,
})
export class ClientFormComponent implements OnInit {
  /** Bound from the route parameter thanks to withComponentInputBinding(). */
  readonly id = input<string>();

  private readonly clientService = inject(ClientService);
  private readonly router = inject(Router);

  readonly saving = signal(false);
  readonly error = signal('');
  readonly regimes = entries(REGIME_LABELS);

  readonly form = inject(FormBuilder).nonNullable.group({
    companyName: ['', [Validators.required, Validators.maxLength(150)]],
    taxId: ['', [Validators.required, Validators.maxLength(30)]],
    fiscalRegime: ['REAL' as FiscalRegime, Validators.required],
    email: ['', [Validators.email, Validators.maxLength(120)]],
    phone: ['', Validators.pattern(/^[+0-9 ]{0,30}$/)],
    address: ['', Validators.maxLength(255)],
  });

  ngOnInit(): void {
    const id = this.id();
    if (id) {
      this.clientService.get(+id).subscribe({
        next: (client) =>
          this.form.patchValue({
            ...client,
            email: client.email ?? '',
            phone: client.phone ?? '',
            address: client.address ?? '',
          }),
        error: (err) => this.error.set(errorMessage(err)),
      });
    }
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.error.set('');
    const value = this.form.getRawValue();
    const request: ClientRequest = {
      ...value,
      email: value.email || null,
      phone: value.phone || null,
      address: value.address || null,
    };
    const id = this.id();
    const call = id ? this.clientService.update(+id, request) : this.clientService.create(request);
    call.subscribe({
      next: () => this.router.navigate(['/clients']),
      error: (err) => {
        this.saving.set(false);
        applyServerErrors(this.form, err);
        this.error.set(errorMessage(err));
      },
    });
  }
}
