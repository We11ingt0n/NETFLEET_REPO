import { Inject, Injectable } from '@nestjs/common';
import { IDriverRepository, DRIVER_REPOSITORY } from '../../domain/repositories/driver.repository.interface';
import { PrismaService } from '../../../../shared/database/prisma.service';

@Injectable()
export class DeactivateDriverUseCase {
  constructor(
    @Inject(DRIVER_REPOSITORY) private readonly driverRepository: IDriverRepository,
    private readonly prisma: PrismaService,
  ) {}

  async execute(id: string, companyId: string, currentUserId: string) {
    await this.driverRepository.softDelete(id, companyId);

    await this.prisma.auditLog.create({
      data: {
        userId: currentUserId,
        action: 'DRIVER_DEACTIVATED',
        entity: 'Driver',
        entityId: id,
      },
    });
  }
}
