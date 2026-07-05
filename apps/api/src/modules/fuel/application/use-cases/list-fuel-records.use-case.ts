import { Inject, Injectable } from '@nestjs/common';
import { IFuelRecordRepository, FUEL_RECORD_REPOSITORY, FuelRecordFilter } from '../../domain/repositories/fuel-record.repository.interface';

@Injectable()
export class ListFuelRecordsUseCase {
  constructor(
    @Inject(FUEL_RECORD_REPOSITORY) private readonly fuelRecordRepository: IFuelRecordRepository,
  ) {}

  execute(companyId: string, filter: FuelRecordFilter) {
    return this.fuelRecordRepository.list(companyId, filter);
  }
}
