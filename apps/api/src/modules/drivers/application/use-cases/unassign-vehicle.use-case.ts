import { Inject, Injectable } from '@nestjs/common';
import { IDriverRepository, DRIVER_REPOSITORY } from '../../domain/repositories/driver.repository.interface';
import { GetDriverUseCase } from './get-driver.use-case';

@Injectable()
export class UnassignVehicleFromDriverUseCase {
  constructor(
    @Inject(DRIVER_REPOSITORY) private readonly driverRepository: IDriverRepository,
    private readonly getDriverUseCase: GetDriverUseCase,
  ) {}

  async execute(driverId: string, companyId: string) {
    const driver = await this.getDriverUseCase.execute(driverId, companyId);
    driver.unassignVehicle();
    return this.driverRepository.update(driver);
  }
}
