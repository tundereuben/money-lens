import { Component, inject, OnInit, signal } from '@angular/core';
import { Transaction } from '../../../core/services/transaction';
import { Expense } from '../../../core/models/expense.model';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TableModule } from 'primeng/table';
import { CATEGORY_ICON_MAP } from '../../../shared/constants/category-icons';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs';
import { Category } from '../../../core/models/category.model';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CommonModule, TableModule, ReactiveFormsModule],
  templateUrl: './transactions.html',
  styleUrl: './transactions.css',
})
export class Transactions implements OnInit {
  private router = inject(Router);
  private transactionService = inject(Transaction);
  private fb = inject(FormBuilder);

  transactions = signal<Expense[]>([]);
  totalExpenses = signal<number>(0);
  categories = signal<Category[]>([])

  filterForm!: FormGroup;

  ngOnInit(): void {
    this.fetchExpenses();
    this.fetchCategories();
    this.createFilterForm();

    this.filterForm.valueChanges.pipe(
      debounceTime(300),
      switchMap(form => {
        const { start_date, end_date } = this.processStartEndDate(form.date);

        return this.transactionService.searchTransactions(
          form.search,
          form.category,
          start_date,
          end_date
        );
      })
    ).subscribe({
      next: (response: any) => this.transactions.set(response),
      error: error => console.error(error)
    });
  }

  createFilterForm() {
    this.filterForm = this.fb.nonNullable.group({
      search: '',
      category: '',
      date: '',
      type: '',
    });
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

  fetchCategories() {
    this.transactionService.getCategories().subscribe({
      next: (response: Category[]) => {
        this.categories.set(response);
      },
      error: (error: any) => {
        console.error('get categories failed', error);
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

  processStartEndDate(period: string) {
    let start_date = '';
    let end_date = '';

    switch (period) {
      case 'today': {
        const today = new Date();
        start_date = this.formatDate(today);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        end_date = this.formatDate(tomorrow);
        break;
      }

      case 'this_week': {
        const today = new Date();

        // Monday as the first day of the week
        const startOfWeek = new Date(today);
        const day = today.getDay();
        const diff = day === 0 ? -6 : 1 - day;

        startOfWeek.setDate(today.getDate() + diff);

        // First day of next week
        const startOfNextWeek = new Date(startOfWeek);
        startOfNextWeek.setDate(startOfWeek.getDate() + 7);

        start_date = this.formatDate(startOfWeek);
        end_date = this.formatDate(startOfNextWeek);

        break;
      }

      case 'this_month': {
        const today = new Date();
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        start_date = this.formatDate(startOfMonth);

        const startOfNextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);
        end_date = this.formatDate(startOfNextMonth);
        break;
      }

      case 'this_year': {
        const today = new Date();
        const startOfYear = new Date(today.getFullYear(), 0, 1);
        start_date = this.formatDate(startOfYear);

        const startOfNextYear = new Date(today.getFullYear() + 1, 0, 1);
        end_date = this.formatDate(startOfNextYear);
        break;
      }

      default:
        break;
    }

    return { start_date, end_date };
  }

  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

}
