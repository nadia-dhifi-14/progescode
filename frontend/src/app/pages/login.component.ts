import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../core/auth.service';
import { FieldErrorComponent } from '../shared/field-error.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, FieldErrorComponent],
  template: `
    <div class="login-page">
      <form class="card login-card" [formGroup]="form" (ngSubmit)="submit()">
        <h1>Progescode</h1>
        <p class="muted">Connectez-vous à l'espace du cabinet</p>

        <label>
          E-mail
          <input type="email" formControlName="email" autocomplete="username">
          <app-field-error [control]="form.controls.email" />
        </label>

        <label>
          Mot de passe
          <input type="password" formControlName="password" autocomplete="current-password">
          <app-field-error [control]="form.controls.password" />
        </label>

        @if (error()) {
          <p class="alert">{{ error() }}</p>
        }

        <button type="submit" class="btn btn-primary" [disabled]="loading()">
          {{ loading() ? 'Connexion…' : 'Se connecter' }}
        </button>

        <p class="demo muted">
          Comptes de démonstration :<br>
          admin&#64;progescode.tn / Admin123!<br>
          comptable&#64;progescode.tn / Comptable123!
        </p>
      </form>
    </div>
  `,
  styles: `
    .login-page { min-height: 100vh; display: grid; place-items: center; padding: 20px;
      background: linear-gradient(135deg, #10243e, #2563eb); }
    .login-card { width: 100%; max-width: 380px; display: flex; flex-direction: column; gap: 14px; }
    h1 { margin: 0; }
    .demo { font-size: 0.8rem; margin: 4px 0 0; }
  `,
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly error = signal('');

  readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set('');
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.status === 401 ? 'E-mail ou mot de passe incorrect.' : 'Serveur injoignable.');
      },
    });
  }
}
