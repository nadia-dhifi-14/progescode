import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { DashboardService } from '../core/api.services';
import { errorMessage } from '../core/errors';
import { DECLARATION_TYPE_LABELS } from '../core/labels';
import { Dashboard } from '../core/models';
import { PageHeaderComponent } from '../shared/page-header.component';
import { StatusBadgeComponent } from '../shared/status-badge.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [PageHeaderComponent, StatusBadgeComponent, RouterLink, DatePipe],
  template: `
    <app-page-header title="Tableau de bord" subtitle="Vue d'ensemble des obligations fiscales du cabinet" />

    @if (error()) {
      <p class="alert">{{ error() }}</p>
    }

    @if (data(); as d) {
      <section class="stats">
        <a class="card stat" routerLink="/clients">
          <span class="value">{{ d.clientCount }}</span><span class="muted">Clients</span>
        </a>
        <a class="card stat" routerLink="/declarations" [queryParams]="{ status: 'TO_PREPARE' }">
          <span class="value">{{ d.toPrepareCount }}</span><span class="muted">Déclarations à préparer</span>
        </a>
        <div class="card stat">
          <span class="value">{{ d.dueThisWeekCount }}</span><span class="muted">Échéances sous 7 jours</span>
        </div>
        <a class="card stat danger" routerLink="/declarations" [queryParams]="{ overdue: true }">
          <span class="value">{{ d.overdueCount }}</span><span class="muted">En retard</span>
        </a>
      </section>

      <section class="card">
        <h2>Prochaines échéances</h2>
        @if (d.upcoming.length) {
          <table class="table">
            <thead>
              <tr><th>Échéance</th><th>Client</th><th>Déclaration</th><th>Période</th><th>Statut</th></tr>
            </thead>
            <tbody>
              @for (item of d.upcoming; track item.id) {
                <tr>
                  <td>{{ item.dueDate | date: 'dd/MM/yyyy' }}</td>
                  <td>{{ item.clientName }}</td>
                  <td>{{ typeLabels[item.type] }}</td>
                  <td>{{ item.period }}</td>
                  <td><app-status-badge [status]="item.status" [overdue]="item.overdue" /></td>
                </tr>
              }
            </tbody>
          </table>
        } @else {
          <p class="muted">Aucune déclaration à préparer. 🎉</p>
        }
      </section>
    }
  `,
  styles: `
    .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; margin-bottom: 20px; }
    .stat { display: flex; flex-direction: column; gap: 4px; text-decoration: none; color: inherit; }
    a.stat:hover { border-color: #2563eb; }
    .value { font-size: 2rem; font-weight: 700; color: #10243e; }
    .danger .value { color: #b42318; }
    h2 { margin: 0 0 12px; font-size: 1.1rem; }
  `,
})
export class DashboardComponent implements OnInit {
  private readonly dashboardService = inject(DashboardService);

  readonly data = signal<Dashboard | null>(null);
  readonly error = signal('');
  readonly typeLabels = DECLARATION_TYPE_LABELS;

  ngOnInit(): void {
    this.dashboardService.summary().subscribe({
      next: (data) => this.data.set(data),
      error: (err) => this.error.set(errorMessage(err)),
    });
  }
}
