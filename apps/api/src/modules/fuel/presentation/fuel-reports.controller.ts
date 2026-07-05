import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/guards/roles.guard';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../../../shared/decorators/current-user.decorator';
import { GetConsumptionReportUseCase } from '../application/use-cases/get-consumption-report.use-case';
import { ConsumptionReportQueryDto } from '../application/dto/consumption-report-query.dto';

@Controller('fuel/reports')
@UseGuards(JwtAuthGuard, RolesGuard)
export class FuelReportsController {
  constructor(private readonly getConsumptionReportUseCase: GetConsumptionReportUseCase) {}

  @Get('consumption')
  @Roles('ADMIN', 'GESTOR', 'ALMOXARIFADO')
  consumption(@Query() query: ConsumptionReportQueryDto, @CurrentUser() user: AuthenticatedUser) {
    return this.getConsumptionReportUseCase.execute(query.vehicleId, user.companyId);
  }
}
