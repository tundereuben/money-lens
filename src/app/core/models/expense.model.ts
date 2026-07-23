import { Category } from "./category.model";

export interface Expense {
    id?: number;
    user_id?: number;
    description: string;
    amount: number;
    category_id: number;
    date?: Date | string;
    notes?: string;
    payment_method_id?: number;
    account_id?: number;
    time?: string;
    category?: Category;
}