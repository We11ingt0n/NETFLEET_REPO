import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IDriverRepository, DRIVER_REPOSITORY } from '../../domain/repositories/driver.repository.interface';

/**
 * Usado pelo endpoint /drivers/me, para o próprio motorista logado
 * consultar seus dados a partir do seu userId (sem precisar saber o driverId).
 */
@Injectable()
export class GetDriverByUserUseCase {
  constructor(
    @Inject(DRIVER_REPOSITORY) private readonly driverRepository: IDriverRepository,
  ) {}

  async execute(userId: string, companyId: string) {
    const driver = await this.driverRepository.findByUserId(userId, companyId);
    if (!driver) {
      throw new NotFoundException('Nenhum motorista vinculado a este usuário');
    }
    return driver;
  }
}
