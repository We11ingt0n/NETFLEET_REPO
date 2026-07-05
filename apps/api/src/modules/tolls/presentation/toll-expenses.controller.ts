import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/guards/roles.guard';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../../../shared/decorators/current-user.decorator';

import { RegisterTollExpenseUseCase } from '../application/use-cases/register-toll-expense.use-case';
import { ListTollExpensesUseCase } from '../application/use-cases/list-toll-expenses.use-case';
import { GetTollCostReportUseCase } from '../application/use-cases/get-toll-cost-report.use-case';

import { CreateTollExpenseDto } from '../application/dto/create-toll-expense.dto';
import { TollExpenseFilterDto } from '../application/dto/toll-expense-filter.dto';
import { TollCostReportQueryDto } from '../application/dto/toll-cost-report-query.dto';

/**
 * Controller HTTP de Pedágios.
 * MOTORISTA pode registrar o próprio pedágio pago em viagem (operação de campo).
 */
@Controller('toll-expenses')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TollExpensesController {
  constructor(
    private readonly registerTollExpenseUseCase: RegisterTollExpenseUseCase,
    private readonly listTollExpensesUseCase: ListTollExpensesUseCase,
    private readonly getTollCostReportUseCase: GetTollCostReportUseCase,
  ) {}

  @Post()
  @Roles('ADMIN', 'GESTOR', 'MOTORISTA')
  create(@Body() dto: CreateTollExpenseDto, @CurrentUser() user: AuthenticatedUser) {
    return this.registerTollExpenseUseCase.execute(dto, user.companyId);
  }

  @Get()
  @Roles('ADMIN', 'GESTOR')
  list(@Query() filter: TollExpenseFilterDto, @CurrentUser() user: AuthenticatedUser) {
    return this.listTollExpensesUseCase.execute(user.companyId, {
      ...filter,
      dateFrom: filter.dateFrom ? new Date(filter.dateFrom) : undefined,
      dateTo: filter.dateTo ? new Date(filter.dateTo) : undefined,
    });
  }

  @Get('reports/cost')
  @Roles('ADMIN', 'GESTOR')
  costReport(@Query() query: TollCostReportQueryDto, @CurrentUser() user: AuthenticatedUser) {
    return this.getTollCostReportUseCase.execute(
      user.companyId,
      new Date(query.dateFrom),
      new Date(query.dateTo),
    );
  }
}
