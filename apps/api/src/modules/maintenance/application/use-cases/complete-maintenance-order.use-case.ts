import { Inject, Injectable } from '@nestjs/common';
import { IMaintenanceOrderRepository, MAINTENANCE_ORDER_REPOSITORY } from '../../domain/repositories/maintenance-order.repository.interface';
import { IMaintenancePlanRepository, MAINTENANCE_PLAN_REPOSITORY } from '../../domain/repositories/maintenance-plan.repository.interface';
import { IVehicleRepository, VEHICLE_REPOSITORY } from '../../../fleet/domain/repositories/vehicle.repository.interface';
import { GetMaintenanceOrderUseCase } from './get-maintenance-order.use-case';
import { PrismaService } from '../../../../shared/database/prisma.service';

/**
 * Concluir uma OS orquestra até três entidades:
 * - MaintenanceOrder: EM_EXECUCAO -> CONCLUIDA, recalcula custo total
 * - Vehicle: volta para ATIVO (reaproveita VehicleEntity.changeStatus)
 * - MaintenancePlan (se houver): recalcula a próxima execução prevista
 */
@Injectable()
export class CompleteMaintenanceOrderUseCase {
  constructor(
    @Inject(MAINTENANCE_ORDER_REPOSITORY) private readonly orderRepository: IMaintenanceOrderRepository,
    @Inject(MAINTENANCE_PLAN_REPOSITORY) private readonly planRepository: IMaintenancePlanRepository,
    @Inject(VEHICLE_REPOSITORY) private readonly vehicleRepository: IVehicleRepository,
    private readonly getOrderUseCase: GetMaintenanceOrderUseCase,
    private readonly prisma: PrismaService,
  ) {}

  async execute(id: string, companyId: string, currentUserId: string) {
    const order = await this.getOrderUseCase.execute(id, companyId);
    const vehicle = await this.vehicleRepository.findById(order.vehicleId, companyId);
    if (!vehicle) throw new Error('Veículo da ordem de serviço não encontrado');

    order.complete(); // regra "só conclui EM_EXECUCAO" + recálculo de custo vivem na entidade
    vehicle.changeStatus('ATIVO');

    await Promise.all([
      this.orderRepository.update(order),
      this.vehicleRepository.update(vehicle),
    ]);

    if (order.planId) {
      const plan = await this.planRepository.findById(order.planId, companyId);
      if (plan) {
        plan.scheduleNextExecution(vehicle.odometerKm);
        await this.planRepository.update(plan);
      }
    }

    await this.prisma.auditLog.create({
      data: {
        userId: currentUserId,
        action: 'MAINTENANCE_ORDER_COMPLETED',
        entity: 'MaintenanceOrder',
        entityId: id,
        metadata: { totalCost: order.totalCost },
      },
    });

    return order;
  }
}
