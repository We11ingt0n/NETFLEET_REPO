import { Inject, Injectable } from '@nestjs/common';
import { IDriverRepository, DRIVER_REPOSITORY } from '../../../drivers/domain/repositories/driver.repository.interface';
import { IWarehouseItemRepository, WAREHOUSE_ITEM_REPOSITORY } from '../../../warehouse/domain/repositories/warehouse-item.repository.interface';
import { IMaintenanceOrderRepository, MAINTENANCE_ORDER_REPOSITORY } from '../../../maintenance/domain/repositories/maintenance-order.repository.interface';
import { IMaintenancePlanRepository, MAINTENANCE_PLAN_REPOSITORY } from '../../../maintenance/domain/repositories/maintenance-plan.repository.interface';
import { IVehicleRepository, VEHICLE_REPOSITORY } from '../../../fleet/domain/repositories/vehicle.repository.interface';

/**
 * Consolida alertas operacionais de vários módulos num único painel:
 * - Motoristas com CNH vencendo (reaproveita o filtro cnhExpiringInDays já existente)
 * - Itens de almoxarifado abaixo do estoque mínimo (reaproveita o filtro belowMinimum já existente)
 * - Ordens de serviço de manutenção em aberto
 * - Planos de manutenção preventiva vencidos (usa MaintenancePlanEntity.isDue() com o
 *   odômetro atual de cada veículo — a regra de "vencido" vive na entidade, o BI só consulta)
 */
@Injectable()
export class GetOperationalAlertsUseCase {
  constructor(
    @Inject(DRIVER_REPOSITORY) private readonly driverRepository: IDriverRepository,
    @Inject(WAREHOUSE_ITEM_REPOSITORY) private readonly warehouseItemRepository: IWarehouseItemRepository,
    @Inject(MAINTENANCE_ORDER_REPOSITORY) private readonly maintenanceOrderRepository: IMaintenanceOrderRepository,
    @Inject(MAINTENANCE_PLAN_REPOSITORY) private readonly maintenancePlanRepository: IMaintenancePlanRepository,
    @Inject(VEHICLE_REPOSITORY) private readonly vehicleRepository: IVehicleRepository,
  ) {}

  async execute(companyId: string) {
    const [driversWithExpiringCnh, itemsBelowMinimum, openMaintenanceOrders, activePlans] = await Promise.all([
      this.driverRepository.list(companyId, { cnhExpiringInDays: 30, pageSize: 100 }),
      this.warehouseItemRepository.list(companyId, { belowMinimum: true, pageSize: 100 }),
      this.maintenanceOrderRepository.list(companyId, { status: 'ABERTA', pageSize: 100 }),
      this.maintenancePlanRepository.listAllActive(companyId),
    ]);

    // Planos vencidos exigem o odômetro atual do veículo — busca uma vez por veículo distinto
    const vehicleIds = Array.from(new Set(activePlans.map((p) => p.vehicleId)));
    const vehicles = await Promise.all(
      vehicleIds.map((id) => this.vehicleRepository.findById(id, companyId)),
    );
    const odometerByVehicle = new Map(
      vehicles.filter((v) => v != null).map((v) => [v!.id, v!.odometerKm]),
    );

    const duePlans = activePlans.filter((plan) => {
      const odometer = odometerByVehicle.get(plan.vehicleId);
      return odometer != null && plan.isDue(odometer);
    });

    return {
      driversWithExpiringCnh: driversWithExpiringCnh.items,
      itemsBelowMinimum: itemsBelowMinimum.items,
      openMaintenanceOrders: openMaintenanceOrders.items,
      dueMaintenancePlans: duePlans,
      summary: {
        driversWithExpiringCnhCount: driversWithExpiringCnh.total,
        itemsBelowMinimumCount: itemsBelowMinimum.total,
        openMaintenanceOrdersCount: openMaintenanceOrders.total,
        dueMaintenancePlansCount: duePlans.length,
      },
    };
  }
}
