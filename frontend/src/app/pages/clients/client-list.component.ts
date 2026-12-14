import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { debounceTime, distinctUntilChanged, startWith, switchMap } from 'rxjs';

import { ClientService } from '../../core/api.services';
import { AuthService } from '../../core/auth.service';
import { errorMessage } from '../../core/errors';
import { REGIME_LABELS } from '../../core/labels';
import { Client } from '../../core/models';
import { PageHeaderComponent } from '../../shared/page-header.component';

@Component({
  selector: 'app-client-list',
  standalone: true,
  imports: [PageHeaderComponent, RouterLink, ReactiveFormsModule],
  template: `
    <app-page-header title="Clients" subtitle="Sociétés suivies par le cabinet">
      <a class="btn btn-primary" routerLink="/clients/new">+ Nouveau client</a>
    </app-page-header>

    <input class="search" type="search" placeholder="Rechercher par raison sociale ou matricule fiscal…"
           [formControl]="search">

    @if (error()) {
      <p class="alert">{{ error() }}</p>
    }

    <div class="card table-card">
      <table class="table">
        <thead>
          <tr><th>Raison sociale</th><th>Matricule fiscal</th><th>Régime</th><th>Contact</th><th></th></tr>
        </thead>
        <tbody>
          @for (client of clients(); track client.id) {
            <tr>
              <td><strong>{{ client.companyName }}</strong><br><span class="muted small">{{ client.address }}</span></td>
              <td><code>{{ client.taxId }}</code></td>
              <td>{{ regimeLabels[client.fiscalRegime] }}</td>
              <td class="small">{{ client.email }}<br>{{ client.phone }}</td>
              <td><div class="row-actions">
                <a class="btn btn-ghost" [routerLink]="['/declarations']" [queryParams]="{ clientId: client.id }">Déclarations</a>
                <a class="btn btn-ghost" [routerLink]="['/clients', client.id, 'edit']">Modifier</a>
                @if (auth.isAdmin()) {
                  <button type="button" class="btn btn-danger" (click)="remove(client)">Supprimer</button>
                }
              </div></td>
            </tr>
          } @empty {
            <tr><td colspan="5" class="muted">Aucun client trouvé.</td></tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: `
    .search { width: 100%; margin-bottom: 16px; }
    .small { font-size: 0.82rem; }
    .row-actions { display: flex; gap: 6px; justify-content: flex-end; }
  `,
})
export class ClientListComponent implements OnInit {
  private readonly clientService = inject(ClientService);
  protected readonly auth = inject(AuthService);

  readonly clients = signal<Client[]>([]);
  readonly error = signal('');
  readonly search = new FormControl('', { nonNullable: true });
  readonly regimeLabels = REGIME_LABELS;

  ngOnInit(): void {
    // Live search: waits 300 ms after typing and cancels outdated requests (switchMap).
    this.search.valueChanges
      .pipe(startWith(''), debounceTime(300), distinctUntilChanged(), switchMap((term) => this.clientService.list(term)))
      .subscribe({
        next: (clients) => this.clients.set(clients),
        error: (err) => this.error.set(errorMessage(err)),
      });
  }

  remove(client: Client): void {
    if (!confirm(`Supprimer ${client.companyName} et toutes ses déclarations ?`)) return;
    this.clientService.delete(client.id).subscribe({
      next: () => this.clients.update((list) => list.filter((c) => c.id !== client.id)),
      error: (err) => this.error.set(errorMessage(err)),
    });
  }
}
