import { Inject, Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { IMaintenanceOrderRepository, MAINTENANCE_ORDER_REPOSITORY } from '../../domain/repositories/maintenance-order.repository.interface';
import { IVehicleRepository, VEHICLE_REPOSITORY } from '../../../fleet/domain/repositories/vehicle.repository.interface';
import { CreateMaintenanceOrderDto } from '../dto/create-maintenance-order.dto';
import { PrismaService } from '../../../../shared/database/prisma.service';

/**
 * Abrir uma OS orquestra Order + Vehicle:
 * - Não permite abrir OS se já existe uma ABERTA/EM_EXECUCAO para o mesmo veículo
 * - Ao abrir, o veículo muda para EM_MANUTENCAO (reaproveita VehicleEntity.changeStatus)
 */
@Injectable()
export class CreateMaintenanceOrderUseCase {
  constructor(
    @Inject(MAINTENANCE_ORDER_REPOSITORY) private readonly orderRepository: IMaintenanceOrderRepository,
    @Inject(VEHICLE_REPOSITORY) private readonly vehicleRepository: IVehicleRepository,
    private readonly prisma: PrismaService,
  ) {}

  async execute(dto: CreateMaintenanceOrderDto, companyId: string, currentUserId: string) {
    const vehicle = await this.vehicleRepository.findById(dto.vehicleId, companyId);
    if (!vehicle) throw new NotFoundException('Veículo não encontrado');

    const existingOpenOrder = await this.orderRepository.findOpenByVehicle(dto.vehicleId, companyId);
    if (existingOpenOrder) {
      throw new BadRequestException('Já existe uma ordem de serviço aberta ou em execução para este veículo');
    }

    const order = await this.orderRepository.create({
      id: undefined as unknown as string,
      type: dto.type,
      problemDescription: dto.problemDescription,
      status: 'ABERTA',
      companyId,
      vehicleId: dto.vehicleId,
      planId: dto.planId ?? null,
      mechanicName: dto.mechanicName ?? null,
      openedAt: new Date(),
      startedAt: null,
      completedAt: null,
      odometerKm: vehicle.odometerKm,
      totalCost: 0,
      notes: dto.notes ?? null,
      items: [],
    });

    vehicle.changeStatus('EM_MANUTENCAO'); // regra "vendido não muda" vive na entidade
    await this.vehicleRepository.update(vehicle);

    await this.prisma.auditLog.create({
      data: {
        userId: currentUserId,
        action: 'MAINTENANCE_ORDER_OPENED',
        entity: 'MaintenanceOrder',
        entityId: order.id,
        metadata: { vehicleId: dto.vehicleId, type: dto.type },
      },
    });

    return order;
  }
}
