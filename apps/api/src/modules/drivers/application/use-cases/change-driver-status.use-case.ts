import { Inject, Injectable } from '@nestjs/common';
import { IDriverRepository, DRIVER_REPOSITORY } from '../../domain/repositories/driver.repository.interface';
import { DriverStatus } from '../../domain/entities/driver.entity';
import { GetDriverUseCase } from './get-driver.use-case';
import { PrismaService } from '../../../../shared/database/prisma.service';

@Injectable()
export class ChangeDriverStatusUseCase {
  constructor(
    @Inject(DRIVER_REPOSITORY) private readonly driverRepository: IDriverRepository,
    private readonly getDriverUseCase: GetDriverUseCase,
    private readonly prisma: PrismaService,
  ) {}

  async execute(id: string, companyId: string, newStatus: DriverStatus, currentUserId: string) {
    const driver = await this.getDriverUseCase.execute(id, companyId);

    driver.changeStatus(newStatus); // regra "EM_VIAGEM exige veículo" vive na entidade

    const updated = await this.driverRepository.update(driver);

    await this.prisma.auditLog.create({
      data: {
        userId: currentUserId,
        action: 'DRIVER_STATUS_CHANGED',
        entity: 'Driver',
        entityId: id,
        metadata: { newStatus },
      },
    });

    return updated;
  }
}
