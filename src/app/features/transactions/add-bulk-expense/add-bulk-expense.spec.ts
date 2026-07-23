import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddBulkExpense } from './add-bulk-expense';

describe('AddBulkExpense', () => {
  let component: AddBulkExpense;
  let fixture: ComponentFixture<AddBulkExpense>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddBulkExpense],
    }).compileComponents();

    fixture = TestBed.createComponent(AddBulkExpense);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
