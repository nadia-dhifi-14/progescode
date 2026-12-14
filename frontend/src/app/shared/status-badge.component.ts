import { Component, computed, input } from '@angular/core';

import { STATUS_LABELS } from '../core/labels';
import { DeclarationStatus } from '../core/models';

/** Coloured badge for a declaration status; shows "En retard" when the deadline has passed. */
@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `<span [class]="'badge ' + cssClass()">{{ label() }}</span>`,
  styles: `
    .badge { display: inline-block; padding: 2px 10px; border-radius: 999px; font-size: 0.78rem; font-weight: 600; white-space: nowrap; }
    .to-prepare { background: #fff4e5; color: #b54708; }
    .filed { background: #e8f1fd; color: #175cd3; }
    .paid { background: #e7f6ec; color: #1a7f37; }
    .overdue { background: #fdecec; color: #b42318; }
  `,
})
export class StatusBadgeComponent {
  readonly status = input.required<DeclarationStatus>();
  readonly overdue = input(false);

  readonly label = computed(() => (this.overdue() ? 'En retard' : STATUS_LABELS[this.status()]));
  readonly cssClass = computed(() =>
    this.overdue() ? 'overdue' : this.status().toLowerCase().replace('_', '-'),
  );
}
