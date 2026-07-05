import { Inject, Injectable } from '@nestjs/common';
import { ITollExpenseRepository, TOLL_EXPENSE_REPOSITORY } from '../../domain/repositories/toll-expense.repository.interface';

@Injectable()
export class GetTollCostReportUseCase {
  constructor(
    @Inject(TOLL_EXPENSE_REPOSITORY) private readonly tollExpenseRepository: ITollExpenseRepository,
  ) {}

  async execute(companyId: string, dateFrom: Date, dateTo: Date) {
    const byVehicle = await this.tollExpenseRepository.sumAmountByVehicle(companyId, dateFrom, dateTo);
    const totalAmount = byVehicle.reduce((sum, v) => sum + v.totalAmount, 0);
    return { dateFrom, dateTo, totalAmount, byVehicle };
  }
}
