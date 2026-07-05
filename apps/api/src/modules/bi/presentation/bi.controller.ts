import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/guards/roles.guard';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../../../shared/decorators/current-user.decorator';

import { GetFleetOverviewUseCase } from '../application/use-cases/get-fleet-overview.use-case';
import { GetCostPerKmReportUseCase } from '../application/use-cases/get-cost-per-km-report.use-case';
import { GetOperationalAlertsUseCase } from '../application/use-cases/get-operational-alerts.use-case';
import { CostPerKmQueryDto } from '../application/dto/cost-per-km-query.dto';

/**
 * Controller HTTP do Dashboard/BI executivo.
 * Puramente leitura — restrito a ADMIN/GESTOR (visão gerencial).
 */
@Controller('bi')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BiController {
  constructor(
    private readonly getFleetOverviewUseCase: GetFleetOverviewUseCase,
    private readonly getCostPerKmReportUseCase: GetCostPerKmReportUseCase,
    private readonly getOperationalAlertsUseCase: GetOperationalAlertsUseCase,
  ) {}

  /**
   * Endpoint único do dashboard: combina visão geral da frota + alertas operacionais.
   * Pensado para popular a tela inicial do Portal do Gestor numa só chamada.
   */
  @Get('dashboard')
  @Roles('ADMIN', 'GESTOR')
  async dashboard(@CurrentUser() user: AuthenticatedUser) {
    const [fleetOverview, alerts] = await Promise.all([
      this.getFleetOverviewUseCase.execute(user.companyId),
      this.getOperationalAlertsUseCase.execute(user.companyId),
    ]);
    return { fleetOverview, alerts };
  }

  @Get('cost-per-km')
  @Roles('ADMIN', 'GESTOR')
  costPerKm(@Query() query: CostPerKmQueryDto, @CurrentUser() user: AuthenticatedUser) {
    return this.getCostPerKmReportUseCase.execute(
      user.companyId,
      new Date(query.dateFrom),
      new Date(query.dateTo),
      query.vehicleId,
    );
  }
}
