import { NgClass, NgFor, NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';

interface DemoCredential {
  label: string;
  email: string;
  password: string;
  role: string;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [NgClass, NgFor, NgIf, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  readonly form = this.fb.nonNullable.group({
    email: ['admin@demo.com', [Validators.required, Validators.email]],
    password: ['admin123', [Validators.required, Validators.minLength(6)]]
  });

  readonly demoCredentials: DemoCredential[] = [
    { label: 'Admin', email: 'admin@demo.com', password: 'admin123', role: 'control total' },
    { label: 'Agente', email: 'agente@demo.com', password: 'agente123', role: 'gestion operativa' },
    { label: 'Usuario', email: 'user@demo.com', password: 'user123', role: 'solicitudes cliente' }
  ];

  isLoading = false;
  errorMessage = '';
  passwordVisible = false;
  selectedCredentialEmail = 'admin@demo.com';

  constructor(
    private readonly fb: FormBuilder,
    private readonly auth: AuthService,
    private readonly router: Router,
    private readonly route: ActivatedRoute
  ) {}

  fillCredential(credential: DemoCredential): void {
    this.selectedCredentialEmail = credential.email;
    this.form.setValue({ email: credential.email, password: credential.password });
  }

  isCredentialSelected(credential: DemoCredential): boolean {
    return credential.email === this.selectedCredentialEmail;
  }

  togglePasswordVisibility(): void {
    this.passwordVisible = !this.passwordVisible;
  }

  submit(): void {
    if (this.form.invalid || this.isLoading) {
      this.form.markAllAsTouched();
      return;
    }

    this.errorMessage = '';
    this.isLoading = true;

    const { email, password } = this.form.getRawValue();

    this.auth
      .login(email, password)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: () => {
          const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? '/tickets';
          this.router.navigateByUrl(returnUrl);
        },
        error: (error: Error) => {
          this.errorMessage = error.message;
        }
      });
  }
}
