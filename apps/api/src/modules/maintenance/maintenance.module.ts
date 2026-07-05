import { Module } from '@nestjs/common';
import { MaintenancePlansController } from './presentation/maintenance-plans.controller';
import { MaintenanceOrdersController } from './presentation/maintenance-orders.controller';

import { CreateMaintenancePlanUseCase } from './application/use-cases/create-maintenance-plan.use-case';
import { ListMaintenancePlansByVehicleUseCase } from './application/use-cases/list-maintenance-plans-by-vehicle.use-case';
import { DeactivateMaintenancePlanUseCase } from './application/use-cases/deactivate-maintenance-plan.use-case';

import { CreateMaintenanceOrderUseCase } from './application/use-cases/create-maintenance-order.use-case';
import { ListMaintenanceOrdersUseCase } from './application/use-cases/list-maintenance-orders.use-case';
import { GetMaintenanceOrderUseCase } from './application/use-cases/get-maintenance-order.use-case';
import { StartMaintenanceOrderUseCase } from './application/use-cases/start-maintenance-order.use-case';
import { AddMaintenanceItemUseCase } from './application/use-cases/add-maintenance-item.use-case';
import { CompleteMaintenanceOrderUseCase } from './application/use-cases/complete-maintenance-order.use-case';
import { CancelMaintenanceOrderUseCase } from './application/use-cases/cancel-maintenance-order.use-case';

import { PrismaMaintenancePlanRepository } from './infrastructure/repositories/prisma-maintenance-plan.repository';
import { PrismaMaintenanceOrderRepository } from './infrastructure/repositories/prisma-maintenance-order.repository';
import { MAINTENANCE_PLAN_REPOSITORY } from './domain/repositories/maintenance-plan.repository.interface';
import { MAINTENANCE_ORDER_REPOSITORY } from './domain/repositories/maintenance-order.repository.interface';

import { FleetModule } from '../fleet/fleet.module';

@Module({
  // Importa Fleet para reutilizar VEHICLE_REPOSITORY — mesma estratégia usada em Trips:
  // dependência por interface de domínio, nunca acesso direto ao Prisma de outro módulo.
  imports: [FleetModule],
  controllers: [MaintenancePlansController, MaintenanceOrdersController],
  providers: [
    CreateMaintenancePlanUseCase,
    ListMaintenancePlansByVehicleUseCase,
    DeactivateMaintenancePlanUseCase,
    CreateMaintenanceOrderUseCase,
    ListMaintenanceOrdersUseCase,
    GetMaintenanceOrderUseCase,
    StartMaintenanceOrderUseCase,
    AddMaintenanceItemUseCase,
    CompleteMaintenanceOrderUseCase,
    CancelMaintenanceOrderUseCase,
    { provide: MAINTENANCE_PLAN_REPOSITORY, useClass: PrismaMaintenancePlanRepository },
    { provide: MAINTENANCE_ORDER_REPOSITORY, useClass: PrismaMaintenanceOrderRepository },
  ],
  exports: [MAINTENANCE_PLAN_REPOSITORY, MAINTENANCE_ORDER_REPOSITORY],
})
export class MaintenanceModule {}
