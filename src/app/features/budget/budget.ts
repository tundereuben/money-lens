import { Component, signal, OnInit } from '@angular/core';
import { inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BudgetService } from '../../core/services/budget';
import { BudgetModel } from '../../core/models/budget.model';
import { Category } from '../../core/models/category.model';
import { Transaction } from '../../core/services/transaction';

@Component({
  selector: 'app-budget',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './budget.html',
  styleUrl: './budget.css',
})
export class Budget implements OnInit {
  budgetService = inject(BudgetService);
  transactionService = inject(Transaction);
  budgets = signal<BudgetModel[]>([]);
  totalBudget = signal(0);
  budgetUsed = signal(0);
  percentBudgetUsed = signal(0);
  totalSavings = signal(0);
  balance = signal(0);

  totalExpenses = signal(0);
  categories = signal<Category[]>([]);
  remainingDays = signal(0);
  lastDayOfMonth = signal(0);
  dailyAverage = signal(0);

  ngOnInit(): void {
    this.loadBudgets();
    this.remainingDays.set(this.getRemainingDaysInMonth());
  }

  loadBudgets(): void {
    this.budgetService.getBudgets().subscribe((data) => {
      console.log('Budget data loaded:', data);
      this.budgets.set(data);
      this.getExpensesSummary();
    });
  }

  getExpensesSummary() {
    this.transactionService.getExpensesSummary().subscribe({
      next: (response: any) => {
        console.log('expenses summary success ', response);
        this.totalExpenses.set(response.total_amount);
        this.categories.set(response.categories);
        this.percentBudgetUsed.set(this.computeBudgetUsed());
        this.dailyAverage.set(response.total_amount / (this.lastDayOfMonth() - this.remainingDays()));
      },
      error: (error: any) => {
        console.error('expenses summary failed', error);
      },
    });
  }

  computeBudgetUsed(): number {
    const budgets = this.budgetService.computeBudgetUsed(this.categories());


    // Calculate total budget from budgets
    this.budgets().forEach((budget) => {
      this.totalBudget.set(this.totalBudget() + budget.amount);
    });

    this.budgetUsed.set(budgets.totalBudgetUsed);
    this.totalSavings.set(this.totalBudget() - budgets.totalBudgetUsed);
    this.balance.set(budgets.balance);
    console.log("computed total budget", this.totalBudget(), this.budgets());
    return (budgets.totalBudgetUsed / this.totalBudget()) * 100;
  }

  getRemainingDaysInMonth(): number {
    const today = new Date();
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    this.lastDayOfMonth.set(lastDay);
    return lastDay - today.getDate();
  }
}
