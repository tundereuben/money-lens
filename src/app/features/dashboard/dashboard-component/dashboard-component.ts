import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../../core/services/auth';
import { Transaction } from '../../../core/services/transaction';
import { DatePipe, DecimalPipe, TitleCasePipe } from '@angular/common';
import { Expense } from '../../../core/models/expense.model';
import { CATEGORY_ICON_MAP } from '../../../shared/constants/category-icons';

@Component({
  selector: 'app-dashboard-component',
  standalone: true,
  imports: [DecimalPipe, RouterLink, TitleCasePipe, DatePipe],
  templateUrl: './dashboard-component.html',
  styleUrl: './dashboard-component.css',
})
export class DashboardComponent implements OnInit {
  private router = inject(Router);
  authService = inject(Auth);
  transactionService = inject(Transaction);

  totalExpenses = signal(0);
  budgetUsed = signal(0);
  totalSavings = signal(0);
  balance = signal(0);
  categories = signal<any[]>([]);
  expenses = signal<Expense[]>([]);

  getCategoryIcon(name: string): string {
    return CATEGORY_ICON_MAP[name] || 'fa-solid fa-circle-question';
  }

  getPercentSpending(category: any): number {
    return (category.total_amount / this.totalExpenses()) * 100;
  }

  ngOnInit(): void {
    this.getExpensesSummary();
    this.getExpenses();
  }

  getExpensesSummary() {
    this.transactionService.getExpensesSummary().subscribe({
      next: (response: any) => {
        console.log('expenses summary success ', response);
        this.totalExpenses.set(response.total_amount);
        this.categories.set(response.categories);
        this.budgetUsed.set(this.computeBudgetUsed());
      },
      error: (error: any) => {
        console.error('expenses summary failed', error);
      },
    });
  }

  getExpenses() {
    this.transactionService.getExpenses().subscribe({
      next: (response: any) => {
        console.log('expenses success ', response);
        this.expenses.set(response);
      },
      error: (error: any) => {
        console.error('expenses failed', error);
      },
    });
  }

  computeBudgetUsed(): number {
    let totalBudgetUsed = 0;
    let totalBudget = 0;
    const categories = this.categories();
    for (const category of categories) {
      if (category.total_amount) {
        totalBudgetUsed += category.total_amount;
      }
      if (category.budget) {
        totalBudget += category.budget;
      }
    }
    this.totalSavings.set(totalBudget - totalBudgetUsed);
    this.balance.set(totalBudget - totalBudgetUsed);
    return (totalBudgetUsed / totalBudget) * 100;
  }
}
