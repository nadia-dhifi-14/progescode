import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from '../core/auth.service';

/** Application frame for logged-in users: sidebar navigation + page content. */
@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="layout">
      <aside class="sidebar">
        <div class="brand">Progescode</div>
        <p class="brand-sub">Gestion de cabinet comptable</p>
        <nav>
          <a routerLink="/dashboard" routerLinkActive="active">Tableau de bord</a>
          <a routerLink="/clients" routerLinkActive="active">Clients</a>
          <a routerLink="/declarations" routerLinkActive="active">Déclarations</a>
        </nav>
        @if (auth.user(); as user) {
          <div class="user">
            <strong>{{ user.fullName }}</strong>
            <span>{{ user.role === 'ADMIN' ? 'Administrateur' : 'Comptable' }}</span>
            <button type="button" class="btn btn-ghost" (click)="auth.logout()">Se déconnecter</button>
          </div>
        }
      </aside>
      <main class="content"><router-outlet /></main>
    </div>
  `,
  styles: `
    .layout { display: grid; grid-template-columns: 240px 1fr; min-height: 100vh; }
    .sidebar { background: #10243e; color: #fff; padding: 24px 16px; display: flex; flex-direction: column; }
    .brand { font-size: 1.35rem; font-weight: 700; letter-spacing: 0.02em; }
    .brand-sub { margin: 2px 0 28px; font-size: 0.8rem; opacity: 0.7; }
    nav { display: flex; flex-direction: column; gap: 4px; }
    nav a { color: #d6e2f0; text-decoration: none; padding: 9px 12px; border-radius: 8px; }
    nav a:hover { background: rgba(255, 255, 255, 0.08); }
    nav a.active { background: #2563eb; color: #fff; }
    .user { margin-top: auto; display: flex; flex-direction: column; gap: 2px; font-size: 0.9rem; }
    .user span { opacity: 0.7; font-size: 0.8rem; margin-bottom: 8px; }
    .user .btn-ghost { color: #fff; border-color: rgba(255, 255, 255, 0.3); }
    .content { padding: 32px; max-width: 1100px; width: 100%; }
    @media (max-width: 760px) {
      .layout { grid-template-columns: 1fr; }
      .content { padding: 20px; }
    }
  `,
})
export class ShellComponent {
  protected readonly auth = inject(AuthService);
}
