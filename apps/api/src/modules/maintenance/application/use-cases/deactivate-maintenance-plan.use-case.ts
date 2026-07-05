import { Inject, Injectable } from '@nestjs/common';
import { IMaintenancePlanRepository, MAINTENANCE_PLAN_REPOSITORY } from '../../domain/repositories/maintenance-plan.repository.interface';

@Injectable()
export class DeactivateMaintenancePlanUseCase {
  constructor(
    @Inject(MAINTENANCE_PLAN_REPOSITORY) private readonly planRepository: IMaintenancePlanRepository,
  ) {}

  execute(id: string, companyId: string) {
    return this.planRepository.softDelete(id, companyId);
  }
}
