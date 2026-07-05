import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IImplementRepository, IMPLEMENT_REPOSITORY } from '../../domain/repositories/implement.repository.interface';
import { IVehicleRepository, VEHICLE_REPOSITORY } from '../../domain/repositories/vehicle.repository.interface';

@Injectable()
export class CoupleImplementUseCase {
  constructor(
    @Inject(IMPLEMENT_REPOSITORY) private readonly implementRepository: IImplementRepository,
    @Inject(VEHICLE_REPOSITORY) private readonly vehicleRepository: IVehicleRepository,
  ) {}

  async execute(implementId: string, vehicleId: string, companyId: string) {
    const implement_ = await this.implementRepository.findById(implementId, companyId);
    if (!implement_) throw new NotFoundException('Implemento não encontrado');

    const vehicle = await this.vehicleRepository.findById(vehicleId, companyId);
    if (!vehicle) throw new NotFoundException('Veículo não encontrado');

    implement_.couple(vehicleId); // regra "já acoplado" vive na entidade

    return this.implementRepository.update(implement_);
  }
}
