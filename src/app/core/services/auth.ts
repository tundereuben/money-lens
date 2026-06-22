import { computed, inject, Service, signal, PLATFORM_ID } from '@angular/core';
import { User } from '../models/user.model';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { environment } from '../../../environments/environment';

@Service()
export class Auth {
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);
  private apiUrl = environment.apiUrl;

  token = signal<string | null>(null);
  currentUser = signal<User | null>(null);
  isAuthenticated = computed(() => this.token() !== null);

  constructor() {
    if (this.isBrowser) {
      this.token = signal<string | null>(localStorage.getItem('token'));
    }
  }

  login(credentials: { email: string; password: string }) {
    return this.http.post<any>(`${this.apiUrl}/auth/login`, credentials, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  register(payload: { first_name: string; last_name: string; email: string; password: string; confirmPassword: string }) {
    return this.http.post<any>(`${this.apiUrl}/auth/register`, payload, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  setAuth(token: string) {
    if (this.isBrowser) {
      localStorage.setItem('token', token);
      this.token.set(localStorage.getItem('token'));
    }
    this.token.set(token);
    // this.currentUser.set(user);
  }

  logout() {
    if (this.isBrowser) {
      localStorage.removeItem('token');
    }
    this.token.set(null);
    this.currentUser.set(null);
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }
}
