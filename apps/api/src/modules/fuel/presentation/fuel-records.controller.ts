import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/guards/roles.guard';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../../../shared/decorators/current-user.decorator';

import { RegisterFuelEntryUseCase } from '../application/use-cases/register-fuel-entry.use-case';
import { ListFuelRecordsUseCase } from '../application/use-cases/list-fuel-records.use-case';

import { CreateFuelRecordDto } from '../application/dto/create-fuel-record.dto';
import { FuelRecordFilterDto } from '../application/dto/fuel-record-filter.dto';

/**
 * Controller HTTP de Abastecimentos.
 * MOTORISTA pode registrar seu próprio abastecimento na bomba (operação de campo).
 */
@Controller('fuel-records')
@UseGuards(JwtAuthGuard, RolesGuard)
export class FuelRecordsController {
  constructor(
    private readonly registerFuelEntryUseCase: RegisterFuelEntryUseCase,
    private readonly listFuelRecordsUseCase: ListFuelRecordsUseCase,
  ) {}

  @Post()
  @Roles('ADMIN', 'GESTOR', 'ALMOXARIFADO', 'MOTORISTA')
  create(@Body() dto: CreateFuelRecordDto, @CurrentUser() user: AuthenticatedUser) {
    return this.registerFuelEntryUseCase.execute(dto, user.companyId, user.id);
  }

  @Get()
  @Roles('ADMIN', 'GESTOR', 'ALMOXARIFADO')
  list(@Query() filter: FuelRecordFilterDto, @CurrentUser() user: AuthenticatedUser) {
    return this.listFuelRecordsUseCase.execute(user.companyId, {
      ...filter,
      dateFrom: filter.dateFrom ? new Date(filter.dateFrom) : undefined,
      dateTo: filter.dateTo ? new Date(filter.dateTo) : undefined,
    });
  }
}
