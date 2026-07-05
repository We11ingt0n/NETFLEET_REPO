import { Module } from '@nestjs/common';
import { WarehouseItemsController } from './presentation/warehouse-items.controller';
import { StockMovementsController } from './presentation/stock-movements.controller';
import { WarehouseBiController } from './presentation/warehouse-bi.controller';

import { CreateWarehouseItemUseCase } from './application/use-cases/create-warehouse-item.use-case';
import { ListWarehouseItemsUseCase } from './application/use-cases/list-warehouse-items.use-case';
import { GetWarehouseItemUseCase } from './application/use-cases/get-warehouse-item.use-case';
import { UpdateWarehouseItemUseCase } from './application/use-cases/update-warehouse-item.use-case';
import { DeactivateWarehouseItemUseCase } from './application/use-cases/deactivate-warehouse-item.use-case';

import { RegisterStockEntryUseCase } from './application/use-cases/register-stock-entry.use-case';
import { RegisterStockExitUseCase } from './application/use-cases/register-stock-exit.use-case';
import { RegisterStockAdjustmentUseCase } from './application/use-cases/register-stock-adjustment.use-case';
import { ListStockMovementsUseCase } from './application/use-cases/list-stock-movements.use-case';
import { CalculateAbcCurveUseCase } from './application/use-cases/calculate-abc-curve.use-case';

import { PrismaWarehouseItemRepository } from './infrastructure/repositories/prisma-warehouse-item.repository';
import { PrismaStockMovementRepository } from './infrastructure/repositories/prisma-stock-movement.repository';
import { WAREHOUSE_ITEM_REPOSITORY } from './domain/repositories/warehouse-item.repository.interface';
import { STOCK_MOVEMENT_REPOSITORY } from './domain/repositories/stock-movement.repository.interface';

@Module({
  controllers: [WarehouseItemsController, StockMovementsController, WarehouseBiController],
  providers: [
    CreateWarehouseItemUseCase,
    ListWarehouseItemsUseCase,
    GetWarehouseItemUseCase,
    UpdateWarehouseItemUseCase,
    DeactivateWarehouseItemUseCase,
    RegisterStockEntryUseCase,
    RegisterStockExitUseCase,
    RegisterStockAdjustmentUseCase,
    ListStockMovementsUseCase,
    CalculateAbcCurveUseCase,
    { provide: WAREHOUSE_ITEM_REPOSITORY, useClass: PrismaWarehouseItemRepository },
    { provide: STOCK_MOVEMENT_REPOSITORY, useClass: PrismaStockMovementRepository },
  ],
  exports: [WAREHOUSE_ITEM_REPOSITORY, STOCK_MOVEMENT_REPOSITORY, RegisterStockEntryUseCase, RegisterStockExitUseCase],
})
export class WarehouseModule {}
