import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/guards/roles.guard';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../../../shared/decorators/current-user.decorator';
import { ListTireHistoryUseCase } from '../application/use-cases/list-tire-history.use-case';

/**
 * Consulta o "jogo de pneus" atual/histórico de um veículo específico
 * (ex: ver quais posições têm pneu e quais estão vagas).
 */
@Controller('vehicles/:vehicleId/tires')
@UseGuards(JwtAuthGuard, RolesGuard)
export class VehicleTiresController {
  constructor(private readonly listTireHistoryUseCase: ListTireHistoryUseCase) {}

  @Get()
  @Roles('ADMIN', 'GESTOR', 'OFICINA')
  list(@Param('vehicleId') vehicleId: string, @CurrentUser() user: AuthenticatedUser) {
    return this.listTireHistoryUseCase.byVehicle(vehicleId, user.companyId);
  }
}
