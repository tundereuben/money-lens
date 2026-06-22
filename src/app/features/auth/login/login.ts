import { Component, inject } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { Auth } from '../../../core/services/auth';
import { FormsModule } from '@angular/forms';
import { Alert } from '../../../core/services/alert';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, FormsModule, ToastModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private router = inject(Router);
  private authService = inject(Auth);
  private alertService = inject(Alert);

  email = '';
  password = '';

  login() {
    this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: (response: any) => {
        this.authService.setAuth(response.access_token);
        this.router.navigate(['/dashboard']);
      },
      error: (error: any) => {
        this.alertService.error(error?.error?.detail || error.message);
      }
    });
  }
}
