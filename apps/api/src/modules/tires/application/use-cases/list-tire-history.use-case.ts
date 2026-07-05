import { Inject, Injectable } from '@nestjs/common';
import { ITireInstallationRepository, TIRE_INSTALLATION_REPOSITORY } from '../../domain/repositories/tire-installation.repository.interface';

@Injectable()
export class ListTireHistoryUseCase {
  constructor(
    @Inject(TIRE_INSTALLATION_REPOSITORY) private readonly installationRepository: ITireInstallationRepository,
  ) {}

  byTire(tireId: string, companyId: string) {
    return this.installationRepository.listByTire(tireId, companyId);
  }

  byVehicle(vehicleId: string, companyId: string) {
    return this.installationRepository.listByVehicle(vehicleId, companyId);
  }
}
