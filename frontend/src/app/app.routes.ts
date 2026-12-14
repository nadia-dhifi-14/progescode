import { Routes } from '@angular/router';

import { authGuard, guestGuard } from './core/auth.guard';
import { ShellComponent } from './layout/shell.component';

/** Pages are lazy-loaded: each one is downloaded only when it is first visited. */
export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/login.component').then((m) => m.LoginComponent),
  },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'clients',
        loadComponent: () => import('./pages/clients/client-list.component').then((m) => m.ClientListComponent),
      },
      {
        path: 'clients/new',
        loadComponent: () => import('./pages/clients/client-form.component').then((m) => m.ClientFormComponent),
      },
      {
        path: 'clients/:id/edit',
        loadComponent: () => import('./pages/clients/client-form.component').then((m) => m.ClientFormComponent),
      },
      {
        path: 'declarations',
        loadComponent: () =>
          import('./pages/declarations/declaration-list.component').then((m) => m.DeclarationListComponent),
      },
      {
        path: 'declarations/new',
        loadComponent: () =>
          import('./pages/declarations/declaration-form.component').then((m) => m.DeclarationFormComponent),
      },
      {
        path: 'declarations/:id/edit',
        loadComponent: () =>
          import('./pages/declarations/declaration-form.component').then((m) => m.DeclarationFormComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
