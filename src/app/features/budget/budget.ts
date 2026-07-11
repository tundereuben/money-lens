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

  totalExpenses = signal(0);
  categories = signal<Category[]>([]);

  ngOnInit(): void {
    this.loadBudgets();
    this.getExpensesSummary();
  }

  loadBudgets(): void {
    this.budgetService.getBudgets().subscribe((data) => {
      console.log('Budget data loaded:', data);
      this.budgets.set(data);
    });
  }

  getExpensesSummary() {
    this.transactionService.getExpensesSummary().subscribe({
      next: (response: any) => {
        console.log('expenses summary success ', response);
        this.totalExpenses.set(response.total_amount);
        this.categories.set(response.categories);
      },
      error: (error: any) => {
        console.error('expenses summary failed', error);
      },
    });
  }
}
