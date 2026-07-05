import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ITireRepository, TIRE_REPOSITORY } from '../../domain/repositories/tire.repository.interface';
import { ITireInstallationRepository, TIRE_INSTALLATION_REPOSITORY } from '../../domain/repositories/tire-installation.repository.interface';
import { GetTireUseCase } from './get-tire.use-case';
import { RemoveTireDto } from '../dto/remove-tire.dto';

/**
 * Remover um pneu orquestra TireInstallation + Tire:
 * - TireInstallation: fecha o ciclo, calcula a distância rodada no trecho
 *   (regra "não regride" vive na entidade)
 * - Tire: acumula a distância rodada na vida útil total (regra vive na entidade)
 */
@Injectable()
export class RemoveTireUseCase {
  constructor(
    @Inject(TIRE_REPOSITORY) private readonly tireRepository: ITireRepository,
    @Inject(TIRE_INSTALLATION_REPOSITORY) private readonly installationRepository: ITireInstallationRepository,
    private readonly getTireUseCase: GetTireUseCase,
  ) {}

  async execute(tireId: string, companyId: string, dto: RemoveTireDto) {
    const tire = await this.getTireUseCase.execute(tireId, companyId);

    const activeInstallation = await this.installationRepository.findActiveByTire(tireId, companyId);
    if (!activeInstallation) {
      throw new NotFoundException('Este pneu não possui uma instalação ativa');
    }

    activeInstallation.close(dto.kmAtRemoval); // regra "não regride" vive na entidade
    await this.installationRepository.update(activeInstallation);

    tire.markAsRemoved(activeInstallation.distanceRoddedKm); // acumula vida útil
    return this.tireRepository.update(tire);
  }
}
