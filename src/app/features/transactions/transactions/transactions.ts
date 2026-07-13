import { Component, inject, OnInit, signal } from '@angular/core';
import { Transaction } from '../../../core/services/transaction';
import { Expense } from '../../../core/models/expense.model';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TableModule } from 'primeng/table';
import { CATEGORY_ICON_MAP } from '../../../shared/constants/category-icons';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CommonModule, TableModule],
  templateUrl: './transactions.html',
  styleUrl: './transactions.css',
})
export class Transactions implements OnInit {
  private router = inject(Router);
  private transactionService = inject(Transaction);

  transactions = signal<Expense[]>([]);
  totalExpenses = signal<number>(0);

  ngOnInit(): void {
    this.fetchExpenses();
  }

  fetchExpenses() {
    this.transactionService.getExpenses().subscribe({
      next: (response: Expense[]) => {
        this.transactions.set(response);
        this.totalExpenses.set(response.reduce((sum, expense) => sum + expense.amount, 0));
      },
      error: (error: any) => {
        console.error('get expenses failed', error);
      },
    });
  }

  editExpense(expense: Expense) {
    this.router.navigate(['/edit-expense', expense.id]);
  }

  deleteExpense(expense_id: number | undefined) {
    if (expense_id === undefined || expense_id === null) {
      return;
    }

    const confirmDelete = window.confirm(`Are you sure you want to delete this transaction?`);
    if (!confirmDelete) {
      return;
    }

    this.transactionService.deleteExpense(expense_id).subscribe({
      next: () => {
        this.fetchExpenses();
      },
      error: (error: any) => {
        console.error('delete expense failed', error);
      },
    });
  }

  getCategoryIcon(name: string): string {
    return CATEGORY_ICON_MAP[name] || 'fa-solid fa-circle-question';
  }
}
