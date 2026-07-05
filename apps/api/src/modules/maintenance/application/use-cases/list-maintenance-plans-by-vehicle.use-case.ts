import { Inject, Injectable } from '@nestjs/common';
import { IMaintenancePlanRepository, MAINTENANCE_PLAN_REPOSITORY } from '../../domain/repositories/maintenance-plan.repository.interface';

@Injectable()
export class ListMaintenancePlansByVehicleUseCase {
  constructor(
    @Inject(MAINTENANCE_PLAN_REPOSITORY) private readonly planRepository: IMaintenancePlanRepository,
  ) {}

  execute(vehicleId: string, companyId: string) {
    return this.planRepository.listByVehicle(vehicleId, companyId);
  }
}
