import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IVehicleRepository, VEHICLE_REPOSITORY } from '../../domain/repositories/vehicle.repository.interface';
import { VehicleEntity } from '../../domain/entities/vehicle.entity';

@Injectable()
export class GetVehicleUseCase {
  constructor(
    @Inject(VEHICLE_REPOSITORY) private readonly vehicleRepository: IVehicleRepository,
  ) {}

  async execute(id: string, companyId: string): Promise<VehicleEntity> {
    const vehicle = await this.vehicleRepository.findById(id, companyId);
    if (!vehicle) {
      throw new NotFoundException('Veículo não encontrado');
    }
    return vehicle;
  }
}
