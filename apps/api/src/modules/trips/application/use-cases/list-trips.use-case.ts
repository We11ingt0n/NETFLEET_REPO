import { Inject, Injectable } from '@nestjs/common';
import { ITripRepository, TRIP_REPOSITORY, TripFilter } from '../../domain/repositories/trip.repository.interface';

@Injectable()
export class ListTripsUseCase {
  constructor(
    @Inject(TRIP_REPOSITORY) private readonly tripRepository: ITripRepository,
  ) {}

  execute(companyId: string, filter: TripFilter) {
    return this.tripRepository.list(companyId, filter);
  }
}
