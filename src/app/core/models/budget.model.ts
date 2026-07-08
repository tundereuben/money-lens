import { Category } from "./category.model";

export interface BudgetModel {
    id: number;
    amount: number;
    categoryId: number;
    userId: number;
    category: Category;
}