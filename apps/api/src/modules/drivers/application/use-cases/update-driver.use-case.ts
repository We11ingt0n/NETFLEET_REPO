import { Inject, Injectable } from '@nestjs/common';
import { IDriverRepository, DRIVER_REPOSITORY } from '../../domain/repositories/driver.repository.interface';
import { UpdateDriverDto } from '../dto/update-driver.dto';
import { GetDriverUseCase } from './get-driver.use-case';
import { PrismaService } from '../../../../shared/database/prisma.service';

@Injectable()
export class UpdateDriverUseCase {
  constructor(
    @Inject(DRIVER_REPOSITORY) private readonly driverRepository: IDriverRepository,
    private readonly getDriverUseCase: GetDriverUseCase,
    private readonly prisma: PrismaService,
  ) {}

  async execute(id: string, companyId: string, dto: UpdateDriverDto, currentUserId: string) {
    const driver = await this.getDriverUseCase.execute(id, companyId);

    const { birthDate, admissionDate, cnhExpiration, ...rest } = dto;
    Object.assign(driver, rest);
    if (birthDate) driver.birthDate = new Date(birthDate);
    if (admissionDate) driver.admissionDate = new Date(admissionDate);
    if (cnhExpiration) driver.cnhExpiration = new Date(cnhExpiration);

    const updated = await this.driverRepository.update(driver);

    await this.prisma.auditLog.create({
      data: {
        userId: currentUserId,
        action: 'DRIVER_UPDATED',
        entity: 'Driver',
        entityId: id,
        metadata: dto as any,
      },
    });

    return updated;
  }
}
