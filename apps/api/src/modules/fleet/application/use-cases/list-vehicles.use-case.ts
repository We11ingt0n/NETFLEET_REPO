import { Inject, Injectable } from '@nestjs/common';
import { IVehicleRepository, VEHICLE_REPOSITORY, VehicleFilter } from '../../domain/repositories/vehicle.repository.interface';

@Injectable()
export class ListVehiclesUseCase {
  constructor(
    @Inject(VEHICLE_REPOSITORY) private readonly vehicleRepository: IVehicleRepository,
  ) {}

  execute(companyId: string, filter: VehicleFilter) {
    return this.vehicleRepository.list(companyId, filter);
  }
}
