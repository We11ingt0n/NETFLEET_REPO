import { Module } from '@nestjs/common';
import { FuelStationsController } from './presentation/fuel-stations.controller';
import { FuelRecordsController } from './presentation/fuel-records.controller';
import { FuelReportsController } from './presentation/fuel-reports.controller';

import { CreateFuelStationUseCase } from './application/use-cases/create-fuel-station.use-case';
import { ListFuelStationsUseCase } from './application/use-cases/list-fuel-stations.use-case';
import { RegisterFuelEntryUseCase } from './application/use-cases/register-fuel-entry.use-case';
import { ListFuelRecordsUseCase } from './application/use-cases/list-fuel-records.use-case';
import { GetConsumptionReportUseCase } from './application/use-cases/get-consumption-report.use-case';

import { PrismaFuelStationRepository } from './infrastructure/repositories/prisma-fuel-station.repository';
import { PrismaFuelRecordRepository } from './infrastructure/repositories/prisma-fuel-record.repository';
import { FUEL_STATION_REPOSITORY } from './domain/repositories/fuel-station.repository.interface';
import { FUEL_RECORD_REPOSITORY } from './domain/repositories/fuel-record.repository.interface';

import { FleetModule } from '../fleet/fleet.module';
import { WarehouseModule } from '../warehouse/warehouse.module';

@Module({
  // Importa Fleet (IVehicleRepository, para atualizar odômetro) e Warehouse
  // (RegisterStockExitUseCase, para debitar tanque próprio) — mesma estratégia
  // de composição por interface/caso de uso já usada em Trips, Maintenance e Purchasing.
  imports: [FleetModule, WarehouseModule],
  controllers: [FuelStationsController, FuelRecordsController, FuelReportsController],
  providers: [
    CreateFuelStationUseCase,
    ListFuelStationsUseCase,
    RegisterFuelEntryUseCase,
    ListFuelRecordsUseCase,
    GetConsumptionReportUseCase,
    { provide: FUEL_STATION_REPOSITORY, useClass: PrismaFuelStationRepository },
    { provide: FUEL_RECORD_REPOSITORY, useClass: PrismaFuelRecordRepository },
  ],
  exports: [FUEL_RECORD_REPOSITORY],
})
export class FuelModule {}
