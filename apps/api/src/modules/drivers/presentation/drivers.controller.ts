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

import { CreateDriverUseCase } from '../application/use-cases/create-driver.use-case';
import { ListDriversUseCase } from '../application/use-cases/list-drivers.use-case';
import { GetDriverUseCase } from '../application/use-cases/get-driver.use-case';
import { GetDriverByUserUseCase } from '../application/use-cases/get-driver-by-user.use-case';
import { UpdateDriverUseCase } from '../application/use-cases/update-driver.use-case';
import { ChangeDriverStatusUseCase } from '../application/use-cases/change-driver-status.use-case';
import { AssignVehicleToDriverUseCase } from '../application/use-cases/assign-vehicle.use-case';
import { UnassignVehicleFromDriverUseCase } from '../application/use-cases/unassign-vehicle.use-case';
import { DeactivateDriverUseCase } from '../application/use-cases/deactivate-driver.use-case';

import { CreateDriverDto } from '../application/dto/create-driver.dto';
import { UpdateDriverDto } from '../application/dto/update-driver.dto';
import { DriverFilterDto } from '../application/dto/driver-filter.dto';
import { ChangeDriverStatusDto } from '../application/dto/change-driver-status.dto';
import { AssignVehicleDto } from '../application/dto/assign-vehicle.dto';

/**
 * Controller HTTP do módulo de Motoristas.
 * Leitura liberada para ADMIN/GESTOR/OFICINA; o próprio motorista acessa só /me.
 * Escrita e operações de atribuição restritas a ADMIN/GESTOR.
 */
@Controller('drivers')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DriversController {
  constructor(
    private readonly createDriverUseCase: CreateDriverUseCase,
    private readonly listDriversUseCase: ListDriversUseCase,
    private readonly getDriverUseCase: GetDriverUseCase,
    private readonly getDriverByUserUseCase: GetDriverByUserUseCase,
    private readonly updateDriverUseCase: UpdateDriverUseCase,
    private readonly changeDriverStatusUseCase: ChangeDriverStatusUseCase,
    private readonly assignVehicleUseCase: AssignVehicleToDriverUseCase,
    private readonly unassignVehicleUseCase: UnassignVehicleFromDriverUseCase,
    private readonly deactivateDriverUseCase: DeactivateDriverUseCase,
  ) {}

  @Post()
  @Roles('ADMIN', 'GESTOR')
  create(@Body() dto: CreateDriverDto, @CurrentUser() user: AuthenticatedUser) {
    return this.createDriverUseCase.execute(dto, user.companyId, user.id);
  }

  @Get()
  @Roles('ADMIN', 'GESTOR', 'OFICINA')
  list(@Query() filter: DriverFilterDto, @CurrentUser() user: AuthenticatedUser) {
    return this.listDriversUseCase.execute(user.companyId, filter);
  }

  // Rota fixa "/me" precisa vir antes de "/:id" para não ser capturada por ela
  @Get('me')
  @Roles('MOTORISTA')
  me(@CurrentUser() user: AuthenticatedUser) {
    return this.getDriverByUserUseCase.execute(user.id, user.companyId);
  }

  @Get(':id')
  @Roles('ADMIN', 'GESTOR', 'OFICINA')
  get(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.getDriverUseCase.execute(id, user.companyId);
  }

  @Patch(':id')
  @Roles('ADMIN', 'GESTOR')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateDriverDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.updateDriverUseCase.execute(id, user.companyId, dto, user.id);
  }

  @Patch(':id/status')
  @Roles('ADMIN', 'GESTOR')
  changeStatus(
    @Param('id') id: string,
    @Body() dto: ChangeDriverStatusDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.changeDriverStatusUseCase.execute(id, user.companyId, dto.status, user.id);
  }

  @Patch(':id/assign-vehicle')
  @Roles('ADMIN', 'GESTOR')
  assignVehicle(
    @Param('id') id: string,
    @Body() dto: AssignVehicleDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.assignVehicleUseCase.execute(id, dto.vehicleId, user.companyId, user.id);
  }

  @Patch(':id/unassign-vehicle')
  @Roles('ADMIN', 'GESTOR')
  unassignVehicle(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.unassignVehicleUseCase.execute(id, user.companyId);
  }

  @Delete(':id')
  @Roles('ADMIN', 'GESTOR')
  deactivate(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.deactivateDriverUseCase.execute(id, user.companyId, user.id);
  }
}
