import { Inject, Injectable, BadRequestException } from '@nestjs/common';
import { ITireRepository, TIRE_REPOSITORY } from '../../domain/repositories/tire.repository.interface';
import { ITireInstallationRepository, TIRE_INSTALLATION_REPOSITORY } from '../../domain/repositories/tire-installation.repository.interface';
import { TireInstallationEntity } from '../../domain/entities/tire-installation.entity';
import { GetTireUseCase } from './get-tire.use-case';
import { InstallTireDto } from '../dto/install-tire.dto';

/**
 * Instalar um pneu orquestra Tire + TireInstallation:
 * - Tire: muda para EM_USO (regra "não instala sucateado" vive na entidade)
 * - TireInstallation: abre um novo registro de instalação/posição
 * Valida também que não há outro pneu já instalado na mesma posição do veículo.
 */
@Injectable()
export class InstallTireUseCase {
  constructor(
    @Inject(TIRE_REPOSITORY) private readonly tireRepository: ITireRepository,
    @Inject(TIRE_INSTALLATION_REPOSITORY) private readonly installationRepository: ITireInstallationRepository,
    private readonly getTireUseCase: GetTireUseCase,
  ) {}

  async execute(tireId: string, companyId: string, dto: InstallTireDto) {
    const tire = await this.getTireUseCase.execute(tireId, companyId);

    const alreadyInstalled = await this.installationRepository.findActiveByTire(tireId, companyId);
    if (alreadyInstalled) {
      throw new BadRequestException('Este pneu já está instalado em um veículo');
    }

    const positionOccupied = await this.installationRepository.findActiveByVehicleAndPosition(
      dto.vehicleId,
      dto.position,
      companyId,
    );
    if (positionOccupied) {
      throw new BadRequestException('Já existe um pneu instalado nesta posição do veículo');
    }

    tire.markAsInstalled(); // regra "não instala sucateado" vive na entidade
    await this.tireRepository.update(tire);

    return this.installationRepository.create(
      new TireInstallationEntity(
        undefined as unknown as string,
        tireId,
        dto.vehicleId,
        dto.position,
        dto.kmAtInstall,
        companyId,
      ),
    );
  }
}
