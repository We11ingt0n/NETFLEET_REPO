import { Inject, Injectable } from '@nestjs/common';
import { ITripRepository, TRIP_REPOSITORY } from '../../domain/repositories/trip.repository.interface';
import { UpdateTripDto } from '../dto/update-trip.dto';
import { GetTripUseCase } from './get-trip.use-case';
import { PrismaService } from '../../../../shared/database/prisma.service';

@Injectable()
export class UpdateTripUseCase {
  constructor(
    @Inject(TRIP_REPOSITORY) private readonly tripRepository: ITripRepository,
    private readonly getTripUseCase: GetTripUseCase,
    private readonly prisma: PrismaService,
  ) {}

  async execute(id: string, companyId: string, dto: UpdateTripDto, currentUserId: string) {
    const trip = await this.getTripUseCase.execute(id, companyId);

    trip.ensureEditable(); // regra "só edita PLANEJADA" vive na entidade

    const { scheduledStart, scheduledEnd, ...rest } = dto;
    Object.assign(trip, rest);
    if (scheduledStart) trip.scheduledStart = new Date(scheduledStart);
    if (scheduledEnd) trip.scheduledEnd = new Date(scheduledEnd);

    const updated = await this.tripRepository.update(trip);

    await this.prisma.auditLog.create({
      data: {
        userId: currentUserId,
        action: 'TRIP_UPDATED',
        entity: 'Trip',
        entityId: id,
        metadata: dto as any,
      },
    });

    return updated;
  }
}
