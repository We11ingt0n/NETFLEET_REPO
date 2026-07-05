import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/guards/roles.guard';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../../../shared/decorators/current-user.decorator';

import { RegisterStockEntryUseCase } from '../application/use-cases/register-stock-entry.use-case';
import { RegisterStockExitUseCase } from '../application/use-cases/register-stock-exit.use-case';
import { RegisterStockAdjustmentUseCase } from '../application/use-cases/register-stock-adjustment.use-case';
import { ListStockMovementsUseCase } from '../application/use-cases/list-stock-movements.use-case';

import { StockEntryDto } from '../application/dto/stock-entry.dto';
import { StockExitDto } from '../application/dto/stock-exit.dto';
import { StockAdjustmentDto } from '../application/dto/stock-adjustment.dto';
import { StockMovementFilterDto } from '../application/dto/stock-movement-filter.dto';

@Controller('stock-movements')
@UseGuards(JwtAuthGuard, RolesGuard)
export class StockMovementsController {
  constructor(
    private readonly registerEntryUseCase: RegisterStockEntryUseCase,
    private readonly registerExitUseCase: RegisterStockExitUseCase,
    private readonly registerAdjustmentUseCase: RegisterStockAdjustmentUseCase,
    private readonly listMovementsUseCase: ListStockMovementsUseCase,
  ) {}

  @Post('entry')
  @Roles('ADMIN', 'GESTOR', 'ALMOXARIFADO')
  registerEntry(@Body() dto: StockEntryDto, @CurrentUser() user: AuthenticatedUser) {
    return this.registerEntryUseCase.execute(dto, user.companyId, user.id);
  }

  @Post('exit')
  @Roles('ADMIN', 'GESTOR', 'ALMOXARIFADO', 'OFICINA')
  registerExit(@Body() dto: StockExitDto, @CurrentUser() user: AuthenticatedUser) {
    return this.registerExitUseCase.execute(dto, user.companyId, user.id);
  }

  @Post('adjustment')
  @Roles('ADMIN', 'GESTOR', 'ALMOXARIFADO')
  registerAdjustment(@Body() dto: StockAdjustmentDto, @CurrentUser() user: AuthenticatedUser) {
    return this.registerAdjustmentUseCase.execute(dto, user.companyId, user.id);
  }

  @Get()
  @Roles('ADMIN', 'GESTOR', 'ALMOXARIFADO', 'OFICINA')
  list(@Query() filter: StockMovementFilterDto, @CurrentUser() user: AuthenticatedUser) {
    return this.listMovementsUseCase.execute(user.companyId, filter);
  }
}
