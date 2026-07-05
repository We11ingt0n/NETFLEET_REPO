import { Inject, Injectable } from '@nestjs/common';
import { IVehicleRepository, VEHICLE_REPOSITORY } from '../../domain/repositories/vehicle.repository.interface';
import { VehicleStatus } from '../../domain/entities/vehicle.entity';
import { GetVehicleUseCase } from './get-vehicle.use-case';
import { PrismaService } from '../../../../shared/database/prisma.service';

@Injectable()
export class ChangeVehicleStatusUseCase {
  constructor(
    @Inject(VEHICLE_REPOSITORY) private readonly vehicleRepository: IVehicleRepository,
    private readonly getVehicleUseCase: GetVehicleUseCase,
    private readonly prisma: PrismaService,
  ) {}

  async execute(id: string, companyId: string, newStatus: VehicleStatus, currentUserId: string) {
    const vehicle = await this.getVehicleUseCase.execute(id, companyId);

    // Regra de negócio (ex: veículo VENDIDO não muda mais) vive na entidade
    vehicle.changeStatus(newStatus);

    const updated = await this.vehicleRepository.update(vehicle);

    await this.prisma.auditLog.create({
      data: {
        userId: currentUserId,
        action: 'FLEET_VEHICLE_STATUS_CHANGED',
        entity: 'Vehicle',
        entityId: id,
        metadata: { newStatus },
      },
    });

    return updated;
  }
}
