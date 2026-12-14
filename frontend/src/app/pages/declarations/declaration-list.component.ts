import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { switchMap, startWith } from 'rxjs';

import { ClientService, DeclarationService } from '../../core/api.services';
import { errorMessage } from '../../core/errors';
import { DECLARATION_TYPE_LABELS, STATUS_LABELS, entries } from '../../core/labels';
import { Client, Declaration, DeclarationStatus } from '../../core/models';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

@Component({
  selector: 'app-declaration-list',
  standalone: true,
  imports: [PageHeaderComponent, StatusBadgeComponent, ReactiveFormsModule, RouterLink, DatePipe, DecimalPipe],
  template: `
    <app-page-header title="Déclarations" subtitle="TVA, CNSS, IS, IRPP, acomptes… et leurs échéances">
      <a class="btn btn-primary" routerLink="/declarations/new">+ Nouvelle déclaration</a>
    </app-page-header>

    <form class="filters" [formGroup]="filters">
      <select formControlName="status">
        <option value="">Tous les statuts</option>
        @for (option of statuses; track option.value) {
          <option [value]="option.value">{{ option.label }}</option>
        }
      </select>
      <select formControlName="clientId">
        <option [ngValue]="null">Tous les clients</option>
        @for (client of clients(); track client.id) {
          <option [ngValue]="client.id">{{ client.companyName }}</option>
        }
      </select>
      <label class="check"><input type="checkbox" formControlName="overdue"> En retard uniquement</label>
    </form>

    @if (error()) {
      <p class="alert">{{ error() }}</p>
    }

    <div class="card table-card">
      <table class="table">
        <thead>
          <tr><th>Échéance</th><th>Client</th><th>Type</th><th>Période</th><th class="num">Montant (DT)</th><th>Statut</th><th></th></tr>
        </thead>
        <tbody>
          @for (d of declarations(); track d.id) {
            <tr [class.late]="d.overdue">
              <td class="nowrap">{{ d.dueDate | date: 'dd/MM/yyyy' }}</td>
              <td>{{ d.clientName }}</td>
              <td>{{ typeLabels[d.type] }}</td>
              <td class="nowrap">{{ d.period }}</td>
              <td class="num">{{ d.amount === null ? '—' : (d.amount | number: '1.3-3') }}</td>
              <td><app-status-badge [status]="d.status" [overdue]="d.overdue" /></td>
              <td><div class="row-actions">
                @if (d.status === 'TO_PREPARE') {
                  <button type="button" class="btn btn-ghost" (click)="setStatus(d, 'FILED')" title="Marquer comme déposée">Déposée ✓</button>
                } @else if (d.status === 'FILED') {
                  <button type="button" class="btn btn-ghost" (click)="setStatus(d, 'PAID')" title="Marquer comme payée">Payée ✓</button>
                }
                <a class="btn btn-ghost" [routerLink]="['/declarations', d.id, 'edit']">Modifier</a>
                <button type="button" class="btn btn-danger" (click)="remove(d)">Supprimer</button>
              </div></td>
            </tr>
          } @empty {
            <tr><td colspan="7" class="muted">Aucune déclaration pour ces filtres.</td></tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: `
    .filters { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin-bottom: 16px; }
    .check { display: flex; flex-direction: row; align-items: center; gap: 6px; font-weight: 400; }
    .nowrap { white-space: nowrap; }
    .num { white-space: nowrap; text-align: right; font-variant-numeric: tabular-nums; }
    tr.late td { background: #fff8f7; }
    .row-actions { display: flex; gap: 6px; justify-content: flex-end; }
  `,
})
export class DeclarationListComponent implements OnInit {
  /** Optional query parameters, e.g. /declarations?overdue=true (links from the dashboard). */
  readonly status = input<string>();
  readonly clientId = input<string>();
  readonly overdue = input<string>();

  private readonly declarationService = inject(DeclarationService);
  private readonly clientService = inject(ClientService);

  readonly declarations = signal<Declaration[]>([]);
  readonly clients = signal<Client[]>([]);
  readonly error = signal('');
  readonly statuses = entries(STATUS_LABELS);
  readonly typeLabels = DECLARATION_TYPE_LABELS;

  readonly filters = inject(FormBuilder).nonNullable.group({
    status: ['' as DeclarationStatus | ''],
    clientId: [null as number | null],
    overdue: [false],
  });

  ngOnInit(): void {
    this.filters.patchValue({
      status: (this.status() as DeclarationStatus | undefined) ?? '',
      clientId: this.clientId() ? Number(this.clientId()) : null,
      overdue: this.overdue() === 'true',
    });
    this.clientService.list().subscribe((clients) => this.clients.set(clients));
    this.filters.valueChanges
      .pipe(startWith(this.filters.getRawValue()), switchMap(() => this.declarationService.list(this.filters.getRawValue())))
      .subscribe({
        next: (list) => this.declarations.set(list),
        error: (err) => this.error.set(errorMessage(err)),
      });
  }

  setStatus(declaration: Declaration, status: DeclarationStatus): void {
    this.declarationService.changeStatus(declaration.id, status).subscribe({
      next: (updated) => this.declarations.update((list) => list.map((d) => (d.id === updated.id ? updated : d))),
      error: (err) => this.error.set(errorMessage(err)),
    });
  }

  remove(declaration: Declaration): void {
    if (!confirm('Supprimer cette déclaration ?')) return;
    this.declarationService.delete(declaration.id).subscribe({
      next: () => this.declarations.update((list) => list.filter((d) => d.id !== declaration.id)),
      error: (err) => this.error.set(errorMessage(err)),
    });
  }
}
