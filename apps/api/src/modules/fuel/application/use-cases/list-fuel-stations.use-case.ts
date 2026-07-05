import { Inject, Injectable } from '@nestjs/common';
import { IFuelStationRepository, FUEL_STATION_REPOSITORY } from '../../domain/repositories/fuel-station.repository.interface';

@Injectable()
export class ListFuelStationsUseCase {
  constructor(
    @Inject(FUEL_STATION_REPOSITORY) private readonly stationRepository: IFuelStationRepository,
  ) {}

  execute(companyId: string) {
    return this.stationRepository.list(companyId);
  }
}
