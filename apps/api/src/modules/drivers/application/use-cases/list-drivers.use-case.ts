import { Inject, Injectable } from '@nestjs/common';
import { IDriverRepository, DRIVER_REPOSITORY, DriverFilter } from '../../domain/repositories/driver.repository.interface';

@Injectable()
export class ListDriversUseCase {
  constructor(
    @Inject(DRIVER_REPOSITORY) private readonly driverRepository: IDriverRepository,
  ) {}

  execute(companyId: string, filter: DriverFilter) {
    return this.driverRepository.list(companyId, filter);
  }
}
