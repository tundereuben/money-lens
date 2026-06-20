import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from "@angular/router";
import { Auth } from "../../../core/services/auth";

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {

  private router = inject(Router);
  private authService = inject(Auth);

  registerPayload = {
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    confirmPassword: '',
  }

  constructor() { }

  register() {
    console.log('register', this.registerPayload);

    this.authService.register(this.registerPayload).subscribe({
      next: (response: any) => {
        console.log('register success ', response);
        this.router.navigate(['dashboard']);
      },
      error: (error: any) => {
        console.error('register failed', error);
      },
    });
  }
}
