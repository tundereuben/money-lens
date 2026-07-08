import { Component, signal } from '@angular/core';
import { inject } from '@angular/core';
import { BudgetService } from '../../core/services/budget';
import { BudgetModel } from '../../core/models/budget.model';
import { Category } from '../../core/models/category.model';

@Component({
  selector: 'app-budget',
  standalone: true,
  imports: [],
  templateUrl: './budget.html',
  styleUrl: './budget.css',
})
export class Budget {
  budgetService = inject(BudgetService);
  budgets = signal<BudgetModel[]>([]);

  ngOnInit(): void {
    this.loadBudgets();
  }

  loadBudgets(): void {
    this.budgetService.getBudgets().subscribe((data) => {
      this.budgets.set(data);
    });
  }
}
