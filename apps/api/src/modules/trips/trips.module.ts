import { Module } from '@nestjs/common';
import { TripsController } from './presentation/trips.controller';

import { CreateTripUseCase } from './application/use-cases/create-trip.use-case';
import { ListTripsUseCase } from './application/use-cases/list-trips.use-case';
import { GetTripUseCase } from './application/use-cases/get-trip.use-case';
import { UpdateTripUseCase } from './application/use-cases/update-trip.use-case';
import { StartTripUseCase } from './application/use-cases/start-trip.use-case';
import { FinishTripUseCase } from './application/use-cases/finish-trip.use-case';
import { CancelTripUseCase } from './application/use-cases/cancel-trip.use-case';

import { PrismaTripRepository } from './infrastructure/repositories/prisma-trip.repository';
import { TRIP_REPOSITORY } from './domain/repositories/trip.repository.interface';

import { FleetModule } from '../fleet/fleet.module';
import { DriversModule } from '../drivers/drivers.module';

@Module({
  // Importa Fleet e Drivers para reutilizar seus repositórios (VEHICLE_REPOSITORY, DRIVER_REPOSITORY)
  // via injeção de dependência — Trips nunca acessa Prisma diretamente para essas entidades,
  // apenas as interfaces de domínio expostas por cada módulo.
  imports: [FleetModule, DriversModule],
  controllers: [TripsController],
  providers: [
    CreateTripUseCase,
    ListTripsUseCase,
    GetTripUseCase,
    UpdateTripUseCase,
    StartTripUseCase,
    FinishTripUseCase,
    CancelTripUseCase,
    { provide: TRIP_REPOSITORY, useClass: PrismaTripRepository },
  ],
  exports: [TRIP_REPOSITORY],
})
export class TripsModule {}
