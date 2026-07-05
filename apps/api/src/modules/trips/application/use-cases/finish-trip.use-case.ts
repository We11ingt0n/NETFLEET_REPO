import { Inject, Injectable } from '@nestjs/common';
import { ITripRepository, TRIP_REPOSITORY } from '../../domain/repositories/trip.repository.interface';
import { IDriverRepository, DRIVER_REPOSITORY } from '../../../drivers/domain/repositories/driver.repository.interface';
import { IVehicleRepository, VEHICLE_REPOSITORY } from '../../../fleet/domain/repositories/vehicle.repository.interface';
import { GetTripUseCase } from './get-trip.use-case';
import { PrismaService } from '../../../../shared/database/prisma.service';

/**
 * Finalizar viagem orquestra três entidades:
 * - Trip: EM_ANDAMENTO -> CONCLUIDA, calcula distância percorrida
 * - Driver: libera o motorista (volta a DISPONIVEL)
 * - Vehicle: atualiza o odômetro do veículo com o valor final da viagem
 *   (reaproveita a regra "odômetro não regride" já existente em VehicleEntity)
 */
@Injectable()
export class FinishTripUseCase {
  constructor(
    @Inject(TRIP_REPOSITORY) private readonly tripRepository: ITripRepository,
    @Inject(DRIVER_REPOSITORY) private readonly driverRepository: IDriverRepository,
    @Inject(VEHICLE_REPOSITORY) private readonly vehicleRepository: IVehicleRepository,
    private readonly getTripUseCase: GetTripUseCase,
    private readonly prisma: PrismaService,
  ) {}

  async execute(id: string, companyId: string, endOdometerKm: number, currentUserId: string) {
    const trip = await this.getTripUseCase.execute(id, companyId);
    const [driver, vehicle] = await Promise.all([
      this.driverRepository.findById(trip.driverId, companyId),
      this.vehicleRepository.findById(trip.vehicleId, companyId),
    ]);
    if (!driver) throw new Error('Motorista da viagem não encontrado');
    if (!vehicle) throw new Error('Veículo da viagem não encontrado');

    trip.finish(endOdometerKm); // regra "odômetro final >= inicial" vive na entidade
    driver.unassignVehicle();
    vehicle.updateOdometer(endOdometerKm); // regra "odômetro não regride" vive na entidade

    const [updatedTrip] = await Promise.all([
      this.tripRepository.update(trip),
      this.driverRepository.update(driver),
      this.vehicleRepository.update(vehicle),
    ]);

    await this.prisma.auditLog.create({
      data: {
        userId: currentUserId,
        action: 'TRIP_FINISHED',
        entity: 'Trip',
        entityId: id,
        metadata: { endOdometerKm, distanceKm: updatedTrip.distanceKm },
      },
    });

    return updatedTrip;
  }
}
