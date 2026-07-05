import { Module } from '@nestjs/common';
import { SuppliersController } from './presentation/suppliers.controller';
import { PurchaseOrdersController } from './presentation/purchase-orders.controller';

import { CreateSupplierUseCase } from './application/use-cases/create-supplier.use-case';
import { ListSuppliersUseCase } from './application/use-cases/list-suppliers.use-case';
import { GetSupplierUseCase } from './application/use-cases/get-supplier.use-case';
import { UpdateSupplierUseCase } from './application/use-cases/update-supplier.use-case';
import { DeactivateSupplierUseCase } from './application/use-cases/deactivate-supplier.use-case';

import { CreatePurchaseOrderUseCase } from './application/use-cases/create-purchase-order.use-case';
import { ListPurchaseOrdersUseCase } from './application/use-cases/list-purchase-orders.use-case';
import { GetPurchaseOrderUseCase } from './application/use-cases/get-purchase-order.use-case';
import { ApprovePurchaseOrderUseCase } from './application/use-cases/approve-purchase-order.use-case';
import { ReceivePurchaseOrderItemUseCase } from './application/use-cases/receive-purchase-order-item.use-case';
import { CancelPurchaseOrderUseCase } from './application/use-cases/cancel-purchase-order.use-case';

import { PrismaSupplierRepository } from './infrastructure/repositories/prisma-supplier.repository';
import { PrismaPurchaseOrderRepository } from './infrastructure/repositories/prisma-purchase-order.repository';
import { SUPPLIER_REPOSITORY } from './domain/repositories/supplier.repository.interface';
import { PURCHASE_ORDER_REPOSITORY } from './domain/repositories/purchase-order.repository.interface';

import { WarehouseModule } from '../warehouse/warehouse.module';

@Module({
  // Importa Warehouse para reutilizar IWarehouseItemRepository (validar itens do pedido)
  // e RegisterStockEntryUseCase (gerar entrada real de estoque ao receber) —
  // mesma estratégia de composição por interface usada em Trips e Maintenance.
  imports: [WarehouseModule],
  controllers: [SuppliersController, PurchaseOrdersController],
  providers: [
    CreateSupplierUseCase,
    ListSuppliersUseCase,
    GetSupplierUseCase,
    UpdateSupplierUseCase,
    DeactivateSupplierUseCase,
    CreatePurchaseOrderUseCase,
    ListPurchaseOrdersUseCase,
    GetPurchaseOrderUseCase,
    ApprovePurchaseOrderUseCase,
    ReceivePurchaseOrderItemUseCase,
    CancelPurchaseOrderUseCase,
    { provide: SUPPLIER_REPOSITORY, useClass: PrismaSupplierRepository },
    { provide: PURCHASE_ORDER_REPOSITORY, useClass: PrismaPurchaseOrderRepository },
  ],
})
export class PurchasingModule {}
