import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Category } from '../models/category.model';
import { Expense } from '../models/expense.model';
import { environment } from '../../../environments/environment';

@Service()
export class Transaction {

    private http = inject(HttpClient);
    private apiUrl = environment.apiUrl;

    getCategories(): Observable<Category[]> {
        return this.http.get<Category[]>(`${this.apiUrl}/categories`);
    }

    addExpense(expense: Expense): Observable<Expense> {
        return this.http.post<Expense>(`${this.apiUrl}/expenses`, expense);
    }

    getExpenses(): Observable<Expense[]> {
        return this.http.get<Expense[]>(`${this.apiUrl}/expenses`);
    }

    getExpenseById(id: number): Observable<Expense> {
        return this.http.get<Expense>(`${this.apiUrl}/expenses/${id}`);
    }

    deleteExpense(id: number): Observable<Expense> {
        return this.http.delete<Expense>(`${this.apiUrl}/expenses/${id}`);
    }

    editExpense(id: number, expense: Expense): Observable<Expense> {
        return this.http.patch<Expense>(`${this.apiUrl}/expenses/${id}`, expense);
    }

    getExpensesSummary() {
        return this.http.get(`${this.apiUrl}/expenses/summary`);
    }

    processVoiceInput(formData: FormData) {
        return this.http.post(`${this.apiUrl}/ai/voice`, formData);
    }


}
