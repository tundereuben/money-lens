import { inject } from '@angular/core';
import { Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { BudgetModel } from '../models/budget.model';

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
}
