import { Inject, Injectable } from '@nestjs/common';
import { ITollExpenseRepository, TOLL_EXPENSE_REPOSITORY, TollExpenseFilter } from '../../domain/repositories/toll-expense.repository.interface';

@Injectable()
export class ListTollExpensesUseCase {
  constructor(
    @Inject(TOLL_EXPENSE_REPOSITORY) private readonly tollExpenseRepository: ITollExpenseRepository,
  ) {}

  execute(companyId: string, filter: TollExpenseFilter) {
    return this.tollExpenseRepository.list(companyId, filter);
  }
}
