import { TollExpenseEntity } from '../entities/toll-expense.entity';

export const TOLL_EXPENSE_REPOSITORY = Symbol('TOLL_EXPENSE_REPOSITORY');

export interface TollExpenseFilter {
  vehicleId?: string;
  tripId?: string;
  dateFrom?: Date;
  dateTo?: Date;
  page?: number;
  pageSize?: number;
}

export interface ITollExpenseRepository {
  create(expense: Omit<TollExpenseEntity, never>): Promise<TollExpenseEntity>;
  list(companyId: string, filter: TollExpenseFilter): Promise<{ items: TollExpenseEntity[]; total: number }>;
  sumAmountByVehicle(companyId: string, dateFrom: Date, dateTo: Date): Promise<Array<{ vehicleId: string; totalAmount: number }>>;
}
