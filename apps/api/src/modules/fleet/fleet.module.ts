import { Module } from '@nestjs/common';
import { VehiclesController } from './presentation/vehicles.controller';
import { ImplementsController } from './presentation/implements.controller';

import { CreateVehicleUseCase } from './application/use-cases/create-vehicle.use-case';
import { ListVehiclesUseCase } from './application/use-cases/list-vehicles.use-case';
import { GetVehicleUseCase } from './application/use-cases/get-vehicle.use-case';
import { UpdateVehicleUseCase } from './application/use-cases/update-vehicle.use-case';
import { ChangeVehicleStatusUseCase } from './application/use-cases/change-vehicle-status.use-case';
import { UpdateOdometerUseCase } from './application/use-cases/update-odometer.use-case';
import { DeactivateVehicleUseCase } from './application/use-cases/deactivate-vehicle.use-case';

import { CreateImplementUseCase } from './application/use-cases/create-implement.use-case';
import { ListImplementsUseCase } from './application/use-cases/list-implements.use-case';
import { CoupleImplementUseCase } from './application/use-cases/couple-implement.use-case';
import { DecoupleImplementUseCase } from './application/use-cases/decouple-implement.use-case';

import { PrismaVehicleRepository } from './infrastructure/repositories/prisma-vehicle.repository';
import { PrismaImplementRepository } from './infrastructure/repositories/prisma-implement.repository';
import { VEHICLE_REPOSITORY } from './domain/repositories/vehicle.repository.interface';
import { IMPLEMENT_REPOSITORY } from './domain/repositories/implement.repository.interface';

@Module({
  controllers: [VehiclesController, ImplementsController],
  providers: [
    // Use cases
    CreateVehicleUseCase,
    ListVehiclesUseCase,
    GetVehicleUseCase,
    UpdateVehicleUseCase,
    ChangeVehicleStatusUseCase,
    UpdateOdometerUseCase,
    DeactivateVehicleUseCase,
    CreateImplementUseCase,
    ListImplementsUseCase,
    CoupleImplementUseCase,
    DecoupleImplementUseCase,
    // Repositórios (bind da interface de domínio à implementação Prisma)
    { provide: VEHICLE_REPOSITORY, useClass: PrismaVehicleRepository },
    { provide: IMPLEMENT_REPOSITORY, useClass: PrismaImplementRepository },
  ],
  exports: [VEHICLE_REPOSITORY, IMPLEMENT_REPOSITORY],
})
export class FleetModule {}
