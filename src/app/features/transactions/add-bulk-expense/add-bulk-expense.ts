import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize, forkJoin } from 'rxjs';
import { Transaction } from '../../../core/services/transaction';
import { Alert } from '../../../core/services/alert';
import { Category } from '../../../core/models/category.model';
import { CATEGORY_ICON_MAP } from '../../../shared/constants/category-icons';

import { Select } from 'primeng/select';
import { Expense } from '../../../core/models/expense.model';
import { VoiceInput } from "../../../shared/components/voice-input/voice-input";

@Component({
  selector: 'app-add-bulk-expense',
  imports: [
    CommonModule,
    FormsModule,
    VoiceInput
  ],
  templateUrl: './add-bulk-expense.html',
  styleUrl: './add-bulk-expense.css',
})
export class AddBulkExpense implements OnInit {
  private transactionService = inject(Transaction);
  private alertsService = inject(Alert);

  categories: Category[] = [];
  expenses: Expense[] = [];
  isSaving = signal(false);

  paymentMethods = [
    { name: 'Cash', value: 0 },
    { name: 'Debit Card', value: 1 },
    { name: 'Bank Transfer', value: 2 },
    { name: 'USSD', value: 3 }
  ];

  ngOnInit() {
    this.fetchCategories();
  }

  fetchCategories() {
    this.transactionService.getCategories().subscribe({
      next: (response: Category[]) => {
        this.categories = response
      },
      error: (error: any) => {
        console.error('Failed to load categories', error);
      }
    });
  }

  getCurrentTime(): string {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  addRow() {
    this.expenses.push({
      description: '',
      amount: 0,
      category_id: 0,
      date: new Date(),
      time: this.getCurrentTime(),
      payment_method_id: 0,
      notes: ''
    });
  }

  deleteRow(index: number) {
    this.expenses.splice(index, 1);
  }

  get total() {
    return this.expenses.reduce(
      (a, b) => a + (b.amount || 0),
      0
    );
  }

  saveAll() {
    console.log(this.expenses)
    // 1. Validation
    const invalidRow = this.expenses.some(exp =>
      !exp.category_id ||
      !exp.description.trim() ||
      exp.amount === null ||
      exp.amount === undefined ||
      exp.amount <= 0
    );

    if (invalidRow) {
      this.alertsService.error('Please fill in Category, Description, and a valid Amount (> 0) for each row before saving.');
      return;
    }

    // 2. Prepare Payloads
    this.isSaving.set(true);
    const requests = this.expenses.map(exp => {
      const dateStr = exp.date instanceof Date
        ? exp.date.toISOString().split('T')[0]
        : exp.date;

      const timeStr = exp.time
        ? (exp.time.length === 5 ? exp.time + ':00' : exp.time)
        : new Date().toTimeString().split(' ')[0];

      const payload: Expense = {
        description: exp.description,
        amount: exp.amount,
        category_id: Number(exp.category_id),
        date: dateStr,
        payment_method_id: Number(exp.payment_method_id),
        notes: exp.notes,
        time: timeStr
      };

      return this.transactionService.addExpense(payload);
    });

    // 3. Save all in parallel
    forkJoin(requests)
      .pipe(
        finalize(() => {
          this.isSaving.set(false);
          console.log('Finished:', this.isSaving());
        })
      )
      .subscribe({
        next: (results) => {
          this.alertsService.success(`${results.length} expenses saved successfully!`);
          this.expenses = [];
        },
        error: () => {
          this.alertsService.error('Some or all expenses failed to save.');
        }
      });
  }

  onVoiceResponse(expenses: Expense[]) {
    this.expenses.push(...expenses);
  }
}
