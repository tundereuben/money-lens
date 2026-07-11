import { inject } from '@angular/core';
import { Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { BudgetModel } from '../models/budget.model';
import { Category } from '../models/category.model';

@Service()
export class BudgetService {

    private http = inject(HttpClient);
    private apiUrl = environment.apiUrl;

    addBudget(budget: BudgetModel): Observable<BudgetModel> {
        return this.http.post<BudgetModel>(`${this.apiUrl}/budgets`, budget);
    }

    getBudgets(): Observable<BudgetModel[]> {
        return this.http.get<BudgetModel[]>(`${this.apiUrl}/budgets`);
    }

    getBudgetModelById(id: number): Observable<BudgetModel> {
        return this.http.get<BudgetModel>(`${this.apiUrl}/budgets/${id}`);
    }

    deleteBudgetModel(id: number): Observable<BudgetModel> {
        return this.http.delete<BudgetModel>(`${this.apiUrl}/budgets/${id}`);
    }

    editBudgetModel(id: number, budget: BudgetModel): Observable<BudgetModel> {
        return this.http.patch<BudgetModel>(`${this.apiUrl}/budgets/${id}`, budget);
    }


    computeBudgetUsed(categories: Category[]): any {
        let totalBudgetUsed: number = 0;
        let totalBudget: number = 0;
        let totalSavings: number = 0;
        let balance: number = 0;
        let percentBudgetUsed: number = 0;

        for (const category of categories) {
            if (category.total_amount) {
                totalBudgetUsed += category.total_amount;
            }
            if (category.budget) {
                totalBudget += category.budget;
            }
        }
        totalSavings = totalBudget - totalBudgetUsed;
        balance = totalBudget - totalBudgetUsed;
        percentBudgetUsed = (totalBudgetUsed / totalBudget) * 100;

        return {
            totalBudgetUsed,
            totalBudget,
            totalSavings,
            balance,
            percentBudgetUsed
        };
    }
}
