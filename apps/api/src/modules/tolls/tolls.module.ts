import { Module } from '@nestjs/common';
import { TollExpensesController } from './presentation/toll-expenses.controller';

import { RegisterTollExpenseUseCase } from './application/use-cases/register-toll-expense.use-case';
import { ListTollExpensesUseCase } from './application/use-cases/list-toll-expenses.use-case';
import { GetTollCostReportUseCase } from './application/use-cases/get-toll-cost-report.use-case';

import { PrismaTollExpenseRepository } from './infrastructure/repositories/prisma-toll-expense.repository';
import { TOLL_EXPENSE_REPOSITORY } from './domain/repositories/toll-expense.repository.interface';

import { FleetModule } from '../fleet/fleet.module';

@Module({
  // Importa Fleet para validar o veículo do pedágio via IVehicleRepository.
  imports: [FleetModule],
  controllers: [TollExpensesController],
  providers: [
    RegisterTollExpenseUseCase,
    ListTollExpensesUseCase,
    GetTollCostReportUseCase,
    { provide: TOLL_EXPENSE_REPOSITORY, useClass: PrismaTollExpenseRepository },
  ],
  exports: [TOLL_EXPENSE_REPOSITORY],
})
export class TollsModule {}
