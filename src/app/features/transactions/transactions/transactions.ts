import { Component, inject, OnInit, signal } from '@angular/core';
import { Transaction } from '../../../core/services/transaction';
import { Expense } from '../../../core/models/expense.model';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './transactions.html',
  styleUrl: './transactions.css',
})
export class Transactions implements OnInit {

  private router = inject(Router);
  private transactionService = inject(Transaction);

  transactions = signal<Expense[]>([]);

  ngOnInit(): void {
    this.fetchExpenses();
  }

  fetchExpenses() {
    this.transactionService.getExpenses().subscribe({
      next: (response: Expense[]) => {
        this.transactions.set(response);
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
}
