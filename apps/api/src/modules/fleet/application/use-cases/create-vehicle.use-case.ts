import { Inject, Injectable, ConflictException } from '@nestjs/common';
import { IVehicleRepository, VEHICLE_REPOSITORY } from '../../domain/repositories/vehicle.repository.interface';
import { VehicleEntity } from '../../domain/entities/vehicle.entity';
import { CreateVehicleDto } from '../dto/create-vehicle.dto';
import { PrismaService } from '../../../../shared/database/prisma.service';

@Injectable()
export class CreateVehicleUseCase {
  constructor(
    @Inject(VEHICLE_REPOSITORY) private readonly vehicleRepository: IVehicleRepository,
    private readonly prisma: PrismaService,
  ) {}

  async execute(
    dto: CreateVehicleDto,
    companyId: string,
    currentUserId: string,
  ): Promise<VehicleEntity> {
    const [existingByPlate, existingByRenavam] = await Promise.all([
      this.vehicleRepository.findByPlate(dto.plate, companyId),
      this.vehicleRepository.findByRenavam(dto.renavam, companyId),
    ]);

    if (existingByPlate) {
      throw new ConflictException('Já existe um veículo cadastrado com esta placa');
    }
    if (existingByRenavam) {
      throw new ConflictException('Já existe um veículo cadastrado com este RENAVAM');
    }

    const vehicle = await this.vehicleRepository.create({
      id: undefined as unknown as string,
      plate: dto.plate.toUpperCase(),
      renavam: dto.renavam,
      chassis: dto.chassis,
      brand: dto.brand,
      model: dto.model,
      manufactureYear: dto.manufactureYear,
      modelYear: dto.modelYear,
      type: dto.type,
      fuelType: dto.fuelType,
      capacityKg: dto.capacityKg,
      odometerKm: dto.odometerKm ?? 0,
      status: 'ATIVO',
      companyId,
    });

    await this.prisma.auditLog.create({
      data: {
        userId: currentUserId,
        action: 'FLEET_VEHICLE_CREATED',
        entity: 'Vehicle',
        entityId: vehicle.id,
        metadata: { plate: vehicle.plate },
      },
    });

    return vehicle;
  }
}
