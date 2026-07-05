import { Module } from '@nestjs/common';
import { DriversController } from './presentation/drivers.controller';

import { CreateDriverUseCase } from './application/use-cases/create-driver.use-case';
import { ListDriversUseCase } from './application/use-cases/list-drivers.use-case';
import { GetDriverUseCase } from './application/use-cases/get-driver.use-case';
import { GetDriverByUserUseCase } from './application/use-cases/get-driver-by-user.use-case';
import { UpdateDriverUseCase } from './application/use-cases/update-driver.use-case';
import { ChangeDriverStatusUseCase } from './application/use-cases/change-driver-status.use-case';
import { AssignVehicleToDriverUseCase } from './application/use-cases/assign-vehicle.use-case';
import { UnassignVehicleFromDriverUseCase } from './application/use-cases/unassign-vehicle.use-case';
import { DeactivateDriverUseCase } from './application/use-cases/deactivate-driver.use-case';

import { PrismaDriverRepository } from './infrastructure/repositories/prisma-driver.repository';
import { DRIVER_REPOSITORY } from './domain/repositories/driver.repository.interface';

@Module({
  controllers: [DriversController],
  providers: [
    CreateDriverUseCase,
    ListDriversUseCase,
    GetDriverUseCase,
    GetDriverByUserUseCase,
    UpdateDriverUseCase,
    ChangeDriverStatusUseCase,
    AssignVehicleToDriverUseCase,
    UnassignVehicleFromDriverUseCase,
    DeactivateDriverUseCase,
    { provide: DRIVER_REPOSITORY, useClass: PrismaDriverRepository },
  ],
  exports: [DRIVER_REPOSITORY],
})
export class DriversModule {}
