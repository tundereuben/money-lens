import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Transaction } from '../../../core/services/transaction';
import { Category } from '../../../core/models/category.model';
import { Expense } from '../../../core/models/expense.model';
import { ActivatedRoute, Router } from '@angular/router';
import { CATEGORY_ICON_MAP } from '../../../shared/constants/category-icons';
import { Alert } from '../../../core/services/alert';
import { VoiceInput } from '../../../shared/components/voice-input/voice-input';

@Component({
  selector: 'app-add-expense',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, VoiceInput],
  templateUrl: './add-expense.html',
  styleUrl: './add-expense.css',
})
export class AddExpense implements OnInit {
  private transactionService = inject(Transaction);
  private router = inject(Router);
  private alertsService = inject(Alert);

  addExpensePayload: Expense = {
    description: '',
    amount: 0,
    category_id: 0,
    date: new Date(),
    payment_method_id: 0,
    notes: '',
    account_id: 0,
    time: '',
  };

  selectedCategory = signal<Category>({
    id: 0,
    category_name: '',
    icon: '',
  });

  categories = signal<Category[]>([]);

  addExpenseForm!: FormGroup;
  expense_id: number | undefined = undefined;
  now = new Date();

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
  ) { }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.expense_id = +id;
      this.getExpense(+id);
    }
    this.createAddExpenseForm();
    this.fetchCategories();
  }

  getExpense(id: number) {
    this.transactionService.getExpenseById(id).subscribe({
      next: (response: Expense) => {
        this.addExpenseForm.patchValue(response);
        this.selectedCategory.set({
          id: response.category_id,
          category_name: response.category?.category_name || '',
          icon: response.category?.icon || '',
        });
      },
      error: (error: any) => {
        console.error('get expense failed', error);
      },
    });
  }

  fetchCategories() {
    this.transactionService.getCategories().subscribe({
      next: (response: Category[]) => {
        // const categoriesWithIcons = response.map((category: Category) => {
        //   return {
        //     ...category,
        //     name: category.name || category.category_name,
        //     icon: CATEGORY_ICON_MAP[category.category_name.toLowerCase()] || 'fa-solid fa-circle-question',
        //   };
        // });
        this.categories.set(response);
      },
      error: (error: any) => {
        console.error('categories failed', error);
      },
    });
  }

  createAddExpenseForm() {
    const isoDate = this.now.toISOString().split('T');
    const date = isoDate[0];
    const time = isoDate[1].split('.')[0];
    console.log('date and time >>>', date, time, this.now, isoDate);

    this.addExpenseForm = this.fb.group({
      description: ['', Validators.required],
      amount: ['', Validators.required],
      category_id: ['', Validators.required],
      date: [date, Validators.required],
      payment_method_id: [''],
      notes: [''],
      account_id: [''],
      time: [time, Validators.required],
    });
  }

  saveExpense() {
    this.addExpensePayload = { ...this.addExpenseForm.value };
    this.addExpensePayload.category_id = this.selectedCategory().id;

    if (!this.expense_id) {
      this.addExpense();
    } else {
      this.updateExpense();
    }
  }

  addExpense() {
    this.transactionService.addExpense(this.addExpensePayload).subscribe({
      next: (response: any) => {
        console.log('add expense success ', response);
        this.addExpensePayload = {
          description: '',
          amount: 0,
          category_id: 0,
          date: new Date(),
          payment_method_id: 0,
          notes: '',
          account_id: 0,
          time: '',
        };

        this.selectedCategory.set({
          id: 0,
          category_name: '',
          icon: '',
        });

        this.addExpenseForm.reset();
        this.alertsService.success('Expense added successfully');
      },
      error: (error: any) => {
        console.error('add expense failed', error);
        this.alertsService.error('Failed to add expense');
      },
    });
  }

  updateExpense() {
    if (!this.expense_id) return;
    const updatePayload = {
      amount: this.addExpensePayload.amount,
      description: this.addExpensePayload.description,
      category_id: this.addExpensePayload.category_id,
    };
    this.transactionService.editExpense(this.expense_id, updatePayload).subscribe({
      next: (response: any) => {
        console.log('update expense success ', response);
        this.addExpensePayload = {
          description: '',
          amount: 0,
          category_id: 0,
          date: new Date(),
          payment_method_id: 0,
          notes: '',
          account_id: 0,
          time: '',
        };

        this.selectedCategory.set({
          id: 0,
          category_name: '',
          icon: '',
        });

        this.addExpenseForm.reset();
        this.alertsService.success('Expense updated successfully');
        this.router.navigate(['/transactions']);
      },
      error: (error: any) => {
        console.error('update expense failed', error);
        this.alertsService.error('Failed to update expense');
      },
    });
  }

  selectCategory(category: Category) {
    this.selectedCategory.set(category);
  }

  clearForm() {
    this.addExpenseForm.reset();
    this.selectedCategory.set({
      id: 0,
      category_name: '',
      icon: '',
    });
  }

  onVoiceResponse(expense: Expense[]) {
    const singleExpense = expense[0];
    this.addExpenseForm.patchValue({
      description: singleExpense.description,
      amount: singleExpense.amount,
      category_id: singleExpense.category_id,
      // date: expense.date,
      payment_method_id: singleExpense.payment_method_id,
      notes: singleExpense.notes,
      account_id: singleExpense.account_id,
      // time: expense.time,
    });

    this.selectedCategory.set({
      id: singleExpense.category_id,
      category_name: singleExpense.category?.category_name || '',
      icon: singleExpense.category?.icon || '',
    });
  }
}
