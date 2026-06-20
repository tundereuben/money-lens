import { Component, inject } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { Auth } from '../../../core/services/auth';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private router = inject(Router);
  private authService = inject(Auth);

  email = '';
  password = '';

  login() {
    this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: (response: any) => {
        this.authService.setAuth(response.access_token);
        console.log('login success ', response);
        this.router.navigate(['/dashboard']);
        console.log('NAVIGATED');
      },
      error: (error: any) => {
        console.error('Login failed', error);
      },
    });
  }
}
