import { Inject, Injectable } from '@nestjs/common';
import { IDriverRepository, DRIVER_REPOSITORY } from '../../domain/repositories/driver.repository.interface';
import { GetDriverUseCase } from './get-driver.use-case';
import { PrismaService } from '../../../../shared/database/prisma.service';

@Injectable()
export class AssignVehicleToDriverUseCase {
  constructor(
    @Inject(DRIVER_REPOSITORY) private readonly driverRepository: IDriverRepository,
    private readonly getDriverUseCase: GetDriverUseCase,
    private readonly prisma: PrismaService,
  ) {}

  async execute(driverId: string, vehicleId: string, companyId: string, currentUserId: string) {
    const driver = await this.getDriverUseCase.execute(driverId, companyId);

    // Regra "CNH válida / não suspenso" vive na entidade
    driver.assignVehicle(vehicleId);

    const updated = await this.driverRepository.update(driver);

    await this.prisma.auditLog.create({
      data: {
        userId: currentUserId,
        action: 'DRIVER_VEHICLE_ASSIGNED',
        entity: 'Driver',
        entityId: driverId,
        metadata: { vehicleId },
      },
    });

    return updated;
  }
}
