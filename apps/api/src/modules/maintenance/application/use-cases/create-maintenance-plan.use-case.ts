import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IMaintenancePlanRepository, MAINTENANCE_PLAN_REPOSITORY } from '../../domain/repositories/maintenance-plan.repository.interface';
import { IVehicleRepository, VEHICLE_REPOSITORY } from '../../../fleet/domain/repositories/vehicle.repository.interface';
import { CreateMaintenancePlanDto } from '../dto/create-maintenance-plan.dto';

@Injectable()
export class CreateMaintenancePlanUseCase {
  constructor(
    @Inject(MAINTENANCE_PLAN_REPOSITORY) private readonly planRepository: IMaintenancePlanRepository,
    @Inject(VEHICLE_REPOSITORY) private readonly vehicleRepository: IVehicleRepository,
  ) {}

  async execute(dto: CreateMaintenancePlanDto, companyId: string) {
    const vehicle = await this.vehicleRepository.findById(dto.vehicleId, companyId);
    if (!vehicle) throw new NotFoundException('Veículo não encontrado');

    const nextDueKm = dto.intervalKm ? vehicle.odometerKm + dto.intervalKm : null;
    const nextDueDate = dto.intervalDays
      ? (() => {
          const d = new Date();
          d.setDate(d.getDate() + dto.intervalDays!);
          return d;
        })()
      : null;

    return this.planRepository.create({
      id: undefined as unknown as string,
      description: dto.description,
      companyId,
      vehicleId: dto.vehicleId,
      intervalKm: dto.intervalKm ?? null,
      intervalDays: dto.intervalDays ?? null,
      nextDueKm,
      nextDueDate,
      isActive: true,
    });
  }
}
