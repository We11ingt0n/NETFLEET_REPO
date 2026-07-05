import { Inject, Injectable } from '@nestjs/common';
import { IVehicleRepository, VEHICLE_REPOSITORY } from '../../../fleet/domain/repositories/vehicle.repository.interface';

/**
 * Visão geral da frota: quantos veículos em cada status e % de disponibilidade
 * (ATIVO / total, já que INATIVO/VENDIDO não fazem parte da frota operacional).
 */
@Injectable()
export class GetFleetOverviewUseCase {
  constructor(
    @Inject(VEHICLE_REPOSITORY) private readonly vehicleRepository: IVehicleRepository,
  ) {}

  async execute(companyId: string) {
    const byStatus = await this.vehicleRepository.countByStatus(companyId);
    const total = Object.values(byStatus).reduce((sum, count) => sum + count, 0);
    const operational = byStatus.ATIVO + byStatus.EM_MANUTENCAO;
    const availabilityPercentage =
      operational > 0 ? Math.round((byStatus.ATIVO / operational) * 10000) / 100 : 0;

    return { total, byStatus, availabilityPercentage };
  }
}
