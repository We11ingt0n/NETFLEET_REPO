import { Inject, Injectable } from '@nestjs/common';
import { IVehicleRepository, VEHICLE_REPOSITORY } from '../../domain/repositories/vehicle.repository.interface';
import { UpdateVehicleDto } from '../dto/update-vehicle.dto';
import { GetVehicleUseCase } from './get-vehicle.use-case';
import { PrismaService } from '../../../../shared/database/prisma.service';

@Injectable()
export class UpdateVehicleUseCase {
  constructor(
    @Inject(VEHICLE_REPOSITORY) private readonly vehicleRepository: IVehicleRepository,
    private readonly getVehicleUseCase: GetVehicleUseCase,
    private readonly prisma: PrismaService,
  ) {}

  async execute(id: string, companyId: string, dto: UpdateVehicleDto, currentUserId: string) {
    const vehicle = await this.getVehicleUseCase.execute(id, companyId);

    Object.assign(vehicle, dto);

    const updated = await this.vehicleRepository.update(vehicle);

    await this.prisma.auditLog.create({
      data: {
        userId: currentUserId,
        action: 'FLEET_VEHICLE_UPDATED',
        entity: 'Vehicle',
        entityId: id,
        metadata: dto as any,
      },
    });

    return updated;
  }
}
