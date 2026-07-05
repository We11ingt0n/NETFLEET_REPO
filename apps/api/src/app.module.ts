import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import configuration from './config/configuration';
import { PrismaModule } from './shared/database/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { CompaniesModule } from './modules/companies/companies.module';
import { RolesModule } from './modules/roles/roles.module';
import { FleetModule } from './modules/fleet/fleet.module';
import { DriversModule } from './modules/drivers/drivers.module';
import { TripsModule } from './modules/trips/trips.module';
import { MaintenanceModule } from './modules/maintenance/maintenance.module';
import { WarehouseModule } from './modules/warehouse/warehouse.module';
import { PurchasingModule } from './modules/purchasing/purchasing.module';
import { FuelModule } from './modules/fuel/fuel.module';
import { TiresModule } from './modules/tires/tires.module';
import { TollsModule } from './modules/tolls/tolls.module';
import { BiModule } from './modules/bi/bi.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    PrismaModule,
    AuthModule,
    UsersModule,
    CompaniesModule,
    RolesModule,
    FleetModule,
    DriversModule,
    TripsModule,
    MaintenanceModule,
    WarehouseModule,
    PurchasingModule,
    FuelModule,
    TiresModule,
    TollsModule,
    BiModule,
  ],
})
export class AppModule {}
