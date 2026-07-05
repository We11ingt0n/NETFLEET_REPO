import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ITripRepository, TRIP_REPOSITORY } from '../../domain/repositories/trip.repository.interface';
import { TripEntity } from '../../domain/entities/trip.entity';

@Injectable()
export class GetTripUseCase {
  constructor(
    @Inject(TRIP_REPOSITORY) private readonly tripRepository: ITripRepository,
  ) {}

  async execute(id: string, companyId: string): Promise<TripEntity> {
    const trip = await this.tripRepository.findById(id, companyId);
    if (!trip) {
      throw new NotFoundException('Viagem não encontrada');
    }
    return trip;
  }
}
