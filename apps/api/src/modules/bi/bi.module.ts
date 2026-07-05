import { Module } from '@nestjs/common';
import { BiController } from './presentation/bi.controller';

import { GetFleetOverviewUseCase } from './application/use-cases/get-fleet-overview.use-case';
import { GetCostPerKmReportUseCase } from './application/use-cases/get-cost-per-km-report.use-case';
import { GetOperationalAlertsUseCase } from './application/use-cases/get-operational-alerts.use-case';

import { FleetModule } from '../fleet/fleet.module';
import { DriversModule } from '../drivers/drivers.module';
import { TripsModule } from '../trips/trips.module';
import { MaintenanceModule } from '../maintenance/maintenance.module';
import { WarehouseModule } from '../warehouse/warehouse.module';
import { FuelModule } from '../fuel/fuel.module';
import { TollsModule } from '../tolls/tolls.module';

/**
 * BiModule não possui domain/ nem infrastructure/ próprios: ele não gerencia
 * o ciclo de vida de nenhuma entidade nova, apenas consolida leituras de
 * entidades que já pertencem a outros módulos. Por isso a "aplicação" aqui
 * é composição pura de interfaces de repositório já existentes — nenhuma
 * regra de negócio nova, nenhum acesso direto ao Prisma de outro módulo.
 */
@Module({
  imports: [
    FleetModule,
    DriversModule,
    TripsModule,
    MaintenanceModule,
    WarehouseModule,
    FuelModule,
    TollsModule,
  ],
  controllers: [BiController],
  providers: [GetFleetOverviewUseCase, GetCostPerKmReportUseCase, GetOperationalAlertsUseCase],
})
export class BiModule {}
