import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/guards/roles.guard';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../../../shared/decorators/current-user.decorator';

import { CreateVehicleUseCase } from '../application/use-cases/create-vehicle.use-case';
import { ListVehiclesUseCase } from '../application/use-cases/list-vehicles.use-case';
import { GetVehicleUseCase } from '../application/use-cases/get-vehicle.use-case';
import { UpdateVehicleUseCase } from '../application/use-cases/update-vehicle.use-case';
import { ChangeVehicleStatusUseCase } from '../application/use-cases/change-vehicle-status.use-case';
import { UpdateOdometerUseCase } from '../application/use-cases/update-odometer.use-case';
import { DeactivateVehicleUseCase } from '../application/use-cases/deactivate-vehicle.use-case';

import { CreateVehicleDto } from '../application/dto/create-vehicle.dto';
import { UpdateVehicleDto } from '../application/dto/update-vehicle.dto';
import { VehicleFilterDto } from '../application/dto/vehicle-filter.dto';
import { ChangeVehicleStatusDto } from '../application/dto/change-vehicle-status.dto';
import { UpdateOdometerDto } from '../application/dto/update-odometer.dto';

/**
 * Controller HTTP do módulo de Frota — Veículos.
 * Só orquestra: valida via DTO/guards, delega para o use case, retorna resposta.
 * Leitura liberada para mais papéis; escrita restrita a ADMIN/GESTOR.
 */
@Controller('vehicles')
@UseGuards(JwtAuthGuard, RolesGuard)
export class VehiclesController {
  constructor(
    private readonly createVehicleUseCase: CreateVehicleUseCase,
    private readonly listVehiclesUseCase: ListVehiclesUseCase,
    private readonly getVehicleUseCase: GetVehicleUseCase,
    private readonly updateVehicleUseCase: UpdateVehicleUseCase,
    private readonly changeVehicleStatusUseCase: ChangeVehicleStatusUseCase,
    private readonly updateOdometerUseCase: UpdateOdometerUseCase,
    private readonly deactivateVehicleUseCase: DeactivateVehicleUseCase,
  ) {}

  @Post()
  @Roles('ADMIN', 'GESTOR')
  create(@Body() dto: CreateVehicleDto, @CurrentUser() user: AuthenticatedUser) {
    return this.createVehicleUseCase.execute(dto, user.companyId, user.id);
  }

  @Get()
  @Roles('ADMIN', 'GESTOR', 'OFICINA')
  list(@Query() filter: VehicleFilterDto, @CurrentUser() user: AuthenticatedUser) {
    return this.listVehiclesUseCase.execute(user.companyId, filter);
  }

  @Get(':id')
  @Roles('ADMIN', 'GESTOR', 'OFICINA')
  get(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.getVehicleUseCase.execute(id, user.companyId);
  }

  @Patch(':id')
  @Roles('ADMIN', 'GESTOR')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateVehicleDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.updateVehicleUseCase.execute(id, user.companyId, dto, user.id);
  }

  @Patch(':id/status')
  @Roles('ADMIN', 'GESTOR', 'OFICINA')
  changeStatus(
    @Param('id') id: string,
    @Body() dto: ChangeVehicleStatusDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.changeVehicleStatusUseCase.execute(id, user.companyId, dto.status, user.id);
  }

  @Patch(':id/odometer')
  @Roles('ADMIN', 'GESTOR', 'MOTORISTA', 'OFICINA')
  updateOdometer(
    @Param('id') id: string,
    @Body() dto: UpdateOdometerDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.updateOdometerUseCase.execute(id, user.companyId, dto.odometerKm);
  }

  @Delete(':id')
  @Roles('ADMIN', 'GESTOR')
  deactivate(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.deactivateVehicleUseCase.execute(id, user.companyId, user.id);
  }
}
