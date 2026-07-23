import { Routes } from '@angular/router';
import { Login } from './features/auth/login/login';
import { Home } from './layout/home/home';
import { DashboardComponent } from './features/dashboard/dashboard-component/dashboard-component';
import { AddExpense } from './features/transactions/add-expense/add-expense';
import { Reports } from './features/reports/reports';
import { Settings } from './features/settings/settings';
import { Register } from './features/auth/register/register';
import { Transactions } from './features/transactions/transactions/transactions';
import { authGuard } from './core/guards/auth-guard';
import { Budget } from './features/budget/budget';
import { guestGuard } from './core/guards/guest-guard';
import { AddBulkExpense } from './features/transactions/add-bulk-expense/add-bulk-expense';

export const routes: Routes = [
  // Redirect empty path to login by default
  {
    path: '',
    component: Home,
    canActivate: [guestGuard],
  },

  // Wildcard route (404 Page Not Found) - Optional but recommended
  // {
  //   path: '**',
  //   redirectTo: 'login',
  // },

  {
    path: 'login',
    component: Login,
    canActivate: [guestGuard],
  },
  {
    path: 'register',
    component: Register,
    canActivate: [guestGuard],
  },
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [authGuard],
  },
  // {
  //   path: 'add-expense',
  //   component: AddExpense,
  //   canActivate: [authGuard],
  // },
  {
    path: 'edit-expense/:id',
    component: AddExpense,
    canActivate: [authGuard],
  },
  {
    path: 'add-expense',
    component: AddBulkExpense,
    canActivate: [authGuard],
  },
  {
    path: 'reports',
    component: Reports,
    canActivate: [authGuard],
  },
  {
    path: 'settings',
    component: Settings,
    canActivate: [authGuard],
  },
  {
    path: 'budget',
    component: Budget,
    canActivate: [authGuard],
  },
  {
    path: 'transactions',
    component: Transactions,
    canActivate: [authGuard],
  },
];
