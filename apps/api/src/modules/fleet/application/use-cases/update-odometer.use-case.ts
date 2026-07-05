import { Inject, Injectable } from '@nestjs/common';
import { IVehicleRepository, VEHICLE_REPOSITORY } from '../../domain/repositories/vehicle.repository.interface';
import { GetVehicleUseCase } from './get-vehicle.use-case';

@Injectable()
export class UpdateOdometerUseCase {
  constructor(
    @Inject(VEHICLE_REPOSITORY) private readonly vehicleRepository: IVehicleRepository,
    private readonly getVehicleUseCase: GetVehicleUseCase,
  ) {}

  async execute(id: string, companyId: string, odometerKm: number) {
    const vehicle = await this.getVehicleUseCase.execute(id, companyId);
    vehicle.updateOdometer(odometerKm); // regra "não pode regredir" vive na entidade
    return this.vehicleRepository.update(vehicle);
  }
}
