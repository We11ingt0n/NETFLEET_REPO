import { Inject, Injectable } from '@nestjs/common';
import { ITripRepository, TRIP_REPOSITORY } from '../../domain/repositories/trip.repository.interface';
import { IDriverRepository, DRIVER_REPOSITORY } from '../../../drivers/domain/repositories/driver.repository.interface';
import { GetTripUseCase } from './get-trip.use-case';
import { PrismaService } from '../../../../shared/database/prisma.service';

@Injectable()
export class CancelTripUseCase {
  constructor(
    @Inject(TRIP_REPOSITORY) private readonly tripRepository: ITripRepository,
    @Inject(DRIVER_REPOSITORY) private readonly driverRepository: IDriverRepository,
    private readonly getTripUseCase: GetTripUseCase,
    private readonly prisma: PrismaService,
  ) {}

  async execute(id: string, companyId: string, currentUserId: string) {
    const trip = await this.getTripUseCase.execute(id, companyId);
    const wasInProgress = trip.status === 'EM_ANDAMENTO';

    trip.cancel(); // regra "não cancela concluída/já cancelada" vive na entidade

    // Se a viagem já estava em andamento, libera o motorista que ficou EM_VIAGEM
    if (wasInProgress) {
      const driver = await this.driverRepository.findById(trip.driverId, companyId);
      if (driver) {
        driver.unassignVehicle();
        await this.driverRepository.update(driver);
      }
    }

    const updated = await this.tripRepository.update(trip);

    await this.prisma.auditLog.create({
      data: {
        userId: currentUserId,
        action: 'TRIP_CANCELLED',
        entity: 'Trip',
        entityId: id,
      },
    });

    return updated;
  }
}
