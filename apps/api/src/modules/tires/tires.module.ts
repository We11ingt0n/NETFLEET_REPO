import { Module } from '@nestjs/common';
import { TiresController } from './presentation/tires.controller';
import { VehicleTiresController } from './presentation/vehicle-tires.controller';

import { CreateTireUseCase } from './application/use-cases/create-tire.use-case';
import { ListTiresUseCase } from './application/use-cases/list-tires.use-case';
import { GetTireUseCase } from './application/use-cases/get-tire.use-case';
import { InstallTireUseCase } from './application/use-cases/install-tire.use-case';
import { RemoveTireUseCase } from './application/use-cases/remove-tire.use-case';
import { RetreadTireUseCase } from './application/use-cases/retread-tire.use-case';
import { ScrapTireUseCase } from './application/use-cases/scrap-tire.use-case';
import { ListTireHistoryUseCase } from './application/use-cases/list-tire-history.use-case';

import { PrismaTireRepository } from './infrastructure/repositories/prisma-tire.repository';
import { PrismaTireInstallationRepository } from './infrastructure/repositories/prisma-tire-installation.repository';
import { TIRE_REPOSITORY } from './domain/repositories/tire.repository.interface';
import { TIRE_INSTALLATION_REPOSITORY } from './domain/repositories/tire-installation.repository.interface';

@Module({
  controllers: [TiresController, VehicleTiresController],
  providers: [
    CreateTireUseCase,
    ListTiresUseCase,
    GetTireUseCase,
    InstallTireUseCase,
    RemoveTireUseCase,
    RetreadTireUseCase,
    ScrapTireUseCase,
    ListTireHistoryUseCase,
    { provide: TIRE_REPOSITORY, useClass: PrismaTireRepository },
    { provide: TIRE_INSTALLATION_REPOSITORY, useClass: PrismaTireInstallationRepository },
  ],
})
export class TiresModule {}
