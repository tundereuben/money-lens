import { CanActivateFn } from '@angular/router';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { Auth } from '../services/auth';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const auth = inject(Auth);
  // const platformId = inject(PLATFORM_ID);

  // const isBrowser = isPlatformBrowser(platformId);

  // if (!isBrowser) {
  //   return false; // or true depending on your SSR strategy
  // }

  const token = localStorage.getItem('token');

  if (auth.isLoggedIn()) return true;
  return router.createUrlTree(['/login']);
};
