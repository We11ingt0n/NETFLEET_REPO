import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/guards/roles.guard';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../../../shared/decorators/current-user.decorator';

import { CreateMaintenancePlanUseCase } from '../application/use-cases/create-maintenance-plan.use-case';
import { ListMaintenancePlansByVehicleUseCase } from '../application/use-cases/list-maintenance-plans-by-vehicle.use-case';
import { DeactivateMaintenancePlanUseCase } from '../application/use-cases/deactivate-maintenance-plan.use-case';
import { CreateMaintenancePlanDto } from '../application/dto/create-maintenance-plan.dto';

@Controller('maintenance-plans')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MaintenancePlansController {
  constructor(
    private readonly createPlanUseCase: CreateMaintenancePlanUseCase,
    private readonly listPlansByVehicleUseCase: ListMaintenancePlansByVehicleUseCase,
    private readonly deactivatePlanUseCase: DeactivateMaintenancePlanUseCase,
  ) {}

  @Post()
  @Roles('ADMIN', 'GESTOR', 'OFICINA')
  create(@Body() dto: CreateMaintenancePlanDto, @CurrentUser() user: AuthenticatedUser) {
    return this.createPlanUseCase.execute(dto, user.companyId);
  }

  @Get('vehicle/:vehicleId')
  @Roles('ADMIN', 'GESTOR', 'OFICINA')
  listByVehicle(@Param('vehicleId') vehicleId: string, @CurrentUser() user: AuthenticatedUser) {
    return this.listPlansByVehicleUseCase.execute(vehicleId, user.companyId);
  }

  @Delete(':id')
  @Roles('ADMIN', 'GESTOR')
  deactivate(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.deactivatePlanUseCase.execute(id, user.companyId);
  }
}
