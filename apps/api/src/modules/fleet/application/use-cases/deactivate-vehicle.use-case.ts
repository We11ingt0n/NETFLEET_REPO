import { Inject, Injectable } from '@nestjs/common';
import { IVehicleRepository, VEHICLE_REPOSITORY } from '../../domain/repositories/vehicle.repository.interface';
import { PrismaService } from '../../../../shared/database/prisma.service';

@Injectable()
export class DeactivateVehicleUseCase {
  constructor(
    @Inject(VEHICLE_REPOSITORY) private readonly vehicleRepository: IVehicleRepository,
    private readonly prisma: PrismaService,
  ) {}

  async execute(id: string, companyId: string, currentUserId: string) {
    await this.vehicleRepository.softDelete(id, companyId);

    await this.prisma.auditLog.create({
      data: {
        userId: currentUserId,
        action: 'FLEET_VEHICLE_DEACTIVATED',
        entity: 'Vehicle',
        entityId: id,
      },
    });
  }
}
