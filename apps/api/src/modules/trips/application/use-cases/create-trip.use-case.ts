import { Inject, Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { ITripRepository, TRIP_REPOSITORY } from '../../domain/repositories/trip.repository.interface';
import { IVehicleRepository, VEHICLE_REPOSITORY } from '../../../fleet/domain/repositories/vehicle.repository.interface';
import { IDriverRepository, DRIVER_REPOSITORY } from '../../../drivers/domain/repositories/driver.repository.interface';
import { CreateTripDto } from '../dto/create-trip.dto';
import { PrismaService } from '../../../../shared/database/prisma.service';

@Injectable()
export class CreateTripUseCase {
  constructor(
    @Inject(TRIP_REPOSITORY) private readonly tripRepository: ITripRepository,
    @Inject(VEHICLE_REPOSITORY) private readonly vehicleRepository: IVehicleRepository,
    @Inject(DRIVER_REPOSITORY) private readonly driverRepository: IDriverRepository,
    private readonly prisma: PrismaService,
  ) {}

  async execute(dto: CreateTripDto, companyId: string, currentUserId: string) {
    const [vehicle, driver] = await Promise.all([
      this.vehicleRepository.findById(dto.vehicleId, companyId),
      this.driverRepository.findById(dto.driverId, companyId),
    ]);

    if (!vehicle) throw new NotFoundException('Veículo não encontrado');
    if (!driver) throw new NotFoundException('Motorista não encontrado');

    if (vehicle.status !== 'ATIVO') {
      throw new BadRequestException('O veículo selecionado não está ATIVO');
    }
    if (driver.status === 'SUSPENSO' || driver.status === 'INATIVO') {
      throw new BadRequestException('O motorista selecionado está suspenso ou inativo');
    }

    const trip = await this.tripRepository.create({
      id: undefined as unknown as string,
      originAddress: dto.originAddress,
      destinationAddress: dto.destinationAddress,
      cargoDescription: dto.cargoDescription ?? null,
      cargoWeightKg: dto.cargoWeightKg ?? null,
      scheduledStart: new Date(dto.scheduledStart),
      scheduledEnd: dto.scheduledEnd ? new Date(dto.scheduledEnd) : null,
      actualStart: null,
      actualEnd: null,
      startOdometerKm: null,
      endOdometerKm: null,
      distanceKm: null,
      notes: dto.notes ?? null,
      status: 'PLANEJADA',
      companyId,
      vehicleId: dto.vehicleId,
      driverId: dto.driverId,
      implementId: dto.implementId ?? null,
    });

    await this.prisma.auditLog.create({
      data: {
        userId: currentUserId,
        action: 'TRIP_CREATED',
        entity: 'Trip',
        entityId: trip.id,
        metadata: { vehicleId: dto.vehicleId, driverId: dto.driverId },
      },
    });

    return trip;
  }
}
