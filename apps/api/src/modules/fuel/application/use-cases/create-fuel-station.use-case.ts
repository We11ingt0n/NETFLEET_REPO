import { Inject, Injectable } from '@nestjs/common';
import { IFuelStationRepository, FUEL_STATION_REPOSITORY } from '../../domain/repositories/fuel-station.repository.interface';
import { CreateFuelStationDto } from '../dto/create-fuel-station.dto';

@Injectable()
export class CreateFuelStationUseCase {
  constructor(
    @Inject(FUEL_STATION_REPOSITORY) private readonly stationRepository: IFuelStationRepository,
  ) {}

  execute(dto: CreateFuelStationDto, companyId: string) {
    return this.stationRepository.create({
      id: undefined as unknown as string,
      name: dto.name,
      companyId,
      document: dto.document ?? null,
      address: dto.address ?? null,
      isActive: true,
    });
  }
}
