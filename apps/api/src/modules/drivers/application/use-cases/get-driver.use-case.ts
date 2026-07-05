import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IDriverRepository, DRIVER_REPOSITORY } from '../../domain/repositories/driver.repository.interface';
import { DriverEntity } from '../../domain/entities/driver.entity';

@Injectable()
export class GetDriverUseCase {
  constructor(
    @Inject(DRIVER_REPOSITORY) private readonly driverRepository: IDriverRepository,
  ) {}

  async execute(id: string, companyId: string): Promise<DriverEntity> {
    const driver = await this.driverRepository.findById(id, companyId);
    if (!driver) {
      throw new NotFoundException('Motorista não encontrado');
    }
    return driver;
  }
}
