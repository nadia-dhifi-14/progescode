import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ClientService, DeclarationService } from '../../core/api.services';
import { applyServerErrors, errorMessage } from '../../core/errors';
import { DECLARATION_TYPE_LABELS, STATUS_LABELS, entries } from '../../core/labels';
import { Client, DeclarationRequest, DeclarationStatus, DeclarationType } from '../../core/models';
import { FieldErrorComponent } from '../../shared/field-error.component';
import { PageHeaderComponent } from '../../shared/page-header.component';

@Component({
  selector: 'app-declaration-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, PageHeaderComponent, FieldErrorComponent],
  template: `
    <app-page-header [title]="id() ? 'Modifier la déclaration' : 'Nouvelle déclaration'" />

    <form class="card form-grid" [formGroup]="form" (ngSubmit)="save()">
      <label class="full">
        Client *
        <select formControlName="clientId">
          <option [ngValue]="null" disabled>Choisir un client…</option>
          @for (client of clients(); track client.id) {
            <option [ngValue]="client.id">{{ client.companyName }} ({{ client.taxId }})</option>
          }
        </select>
        <app-field-error [control]="form.controls.clientId" />
      </label>
      <label>
        Type *
        <select formControlName="type">
          @for (option of types; track option.value) {
            <option [value]="option.value">{{ option.label }}</option>
          }
        </select>
      </label>
      <label>
        Période *
        <input formControlName="period" placeholder="2024-03 ou 2024-Q1">
        <app-field-error [control]="form.controls.period" />
      </label>
      <label>
        Date d'échéance *
        <input type="date" formControlName="dueDate">
        <app-field-error [control]="form.controls.dueDate" />
      </label>
      <label>
        Montant (DT)
        <input type="number" step="0.001" min="0" formControlName="amount">
        <app-field-error [control]="form.controls.amount" />
      </label>
      <label>
        Statut
        <select formControlName="status">
          @for (option of statuses; track option.value) {
            <option [value]="option.value">{{ option.label }}</option>
          }
        </select>
      </label>
      <label class="full">
        Notes
        <textarea rows="3" formControlName="notes"></textarea>
        <app-field-error [control]="form.controls.notes" />
      </label>

      @if (error()) {
        <p class="alert full">{{ error() }}</p>
      }

      <div class="full form-actions">
        <a class="btn btn-ghost" routerLink="/declarations">Annuler</a>
        <button type="submit" class="btn btn-primary" [disabled]="saving()">Enregistrer</button>
      </div>
    </form>
  `,
})
export class DeclarationFormComponent implements OnInit {
  readonly id = input<string>();

  private readonly declarationService = inject(DeclarationService);
  private readonly clientService = inject(ClientService);
  private readonly router = inject(Router);

  readonly clients = signal<Client[]>([]);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly types = entries(DECLARATION_TYPE_LABELS);
  readonly statuses = entries(STATUS_LABELS);

  readonly form = inject(FormBuilder).group({
    clientId: [null as number | null, Validators.required],
    type: ['VAT' as DeclarationType, Validators.required],
    period: ['', [Validators.required, Validators.pattern(/^\d{4}(-(0[1-9]|1[0-2])|-Q[1-4])?$/)]],
    dueDate: ['', Validators.required],
    amount: [null as number | null, Validators.min(0)],
    status: ['TO_PREPARE' as DeclarationStatus],
    notes: ['', Validators.maxLength(500)],
  });

  ngOnInit(): void {
    this.clientService.list().subscribe((clients) => this.clients.set(clients));
    const id = this.id();
    if (id) {
      this.declarationService.get(+id).subscribe({
        next: (d) =>
          this.form.patchValue({
            clientId: d.clientId,
            type: d.type,
            period: d.period,
            dueDate: d.dueDate,
            amount: d.amount,
            status: d.status,
            notes: d.notes ?? '',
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
    const request: DeclarationRequest = {
      clientId: value.clientId!,
      type: value.type!,
      period: value.period!,
      dueDate: value.dueDate!,
      amount: value.amount ?? null,
      status: value.status ?? 'TO_PREPARE',
      notes: value.notes || null,
    };
    const id = this.id();
    const call = id ? this.declarationService.update(+id, request) : this.declarationService.create(request);
    call.subscribe({
      next: () => this.router.navigate(['/declarations']),
      error: (err) => {
        this.saving.set(false);
        applyServerErrors(this.form, err);
        this.error.set(errorMessage(err));
      },
    });
  }
}
