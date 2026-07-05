import { Inject, Injectable } from '@nestjs/common';
import { ITripRepository, TRIP_REPOSITORY } from '../../domain/repositories/trip.repository.interface';
import { IDriverRepository, DRIVER_REPOSITORY } from '../../../drivers/domain/repositories/driver.repository.interface';
import { GetTripUseCase } from './get-trip.use-case';
import { PrismaService } from '../../../../shared/database/prisma.service';

/**
 * Iniciar viagem orquestra duas entidades:
 * - Trip: PLANEJADA -> EM_ANDAMENTO
 * - Driver: fica EM_VIAGEM e assume o veículo (reaproveita a regra de CNH válida
 *   já existente em DriverEntity.assignVehicle)
 */
@Injectable()
export class StartTripUseCase {
  constructor(
    @Inject(TRIP_REPOSITORY) private readonly tripRepository: ITripRepository,
    @Inject(DRIVER_REPOSITORY) private readonly driverRepository: IDriverRepository,
    private readonly getTripUseCase: GetTripUseCase,
    private readonly prisma: PrismaService,
  ) {}

  async execute(id: string, companyId: string, startOdometerKm: number, currentUserId: string) {
    const trip = await this.getTripUseCase.execute(id, companyId);
    const driver = await this.driverRepository.findById(trip.driverId, companyId);
    if (!driver) throw new Error('Motorista da viagem não encontrado');

    trip.start(startOdometerKm); // regra "só inicia PLANEJADA" vive na entidade
    driver.assignVehicle(trip.vehicleId); // regra "CNH válida / não suspenso" vive na entidade

    const [updatedTrip] = await Promise.all([
      this.tripRepository.update(trip),
      this.driverRepository.update(driver),
    ]);

    await this.prisma.auditLog.create({
      data: {
        userId: currentUserId,
        action: 'TRIP_STARTED',
        entity: 'Trip',
        entityId: id,
        metadata: { startOdometerKm },
      },
    });

    return updatedTrip;
  }
}
