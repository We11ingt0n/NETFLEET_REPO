import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/guards/roles.guard';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../../../shared/decorators/current-user.decorator';

import { CreateFuelStationUseCase } from '../application/use-cases/create-fuel-station.use-case';
import { ListFuelStationsUseCase } from '../application/use-cases/list-fuel-stations.use-case';
import { CreateFuelStationDto } from '../application/dto/create-fuel-station.dto';

@Controller('fuel-stations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class FuelStationsController {
  constructor(
    private readonly createStationUseCase: CreateFuelStationUseCase,
    private readonly listStationsUseCase: ListFuelStationsUseCase,
  ) {}

  @Post()
  @Roles('ADMIN', 'GESTOR', 'ALMOXARIFADO')
  create(@Body() dto: CreateFuelStationDto, @CurrentUser() user: AuthenticatedUser) {
    return this.createStationUseCase.execute(dto, user.companyId);
  }

  @Get()
  @Roles('ADMIN', 'GESTOR', 'ALMOXARIFADO', 'MOTORISTA')
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.listStationsUseCase.execute(user.companyId);
  }
}
