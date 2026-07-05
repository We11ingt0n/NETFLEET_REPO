import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IPurchaseOrderRepository, PURCHASE_ORDER_REPOSITORY } from '../../domain/repositories/purchase-order.repository.interface';
import { ISupplierRepository, SUPPLIER_REPOSITORY } from '../../domain/repositories/supplier.repository.interface';
import { IWarehouseItemRepository, WAREHOUSE_ITEM_REPOSITORY } from '../../../warehouse/domain/repositories/warehouse-item.repository.interface';
import { CreatePurchaseOrderDto } from '../dto/create-purchase-order.dto';

@Injectable()
export class CreatePurchaseOrderUseCase {
  constructor(
    @Inject(PURCHASE_ORDER_REPOSITORY) private readonly orderRepository: IPurchaseOrderRepository,
    @Inject(SUPPLIER_REPOSITORY) private readonly supplierRepository: ISupplierRepository,
    @Inject(WAREHOUSE_ITEM_REPOSITORY) private readonly warehouseItemRepository: IWarehouseItemRepository,
  ) {}

  async execute(dto: CreatePurchaseOrderDto, companyId: string) {
    const supplier = await this.supplierRepository.findById(dto.supplierId, companyId);
    if (!supplier) throw new NotFoundException('Fornecedor não encontrado');

    // Valida que todos os itens do pedido existem no catálogo do almoxarifado
    // antes de criar o pedido — evita pedido "órfão" apontando para item inexistente.
    for (const line of dto.items) {
      const item = await this.warehouseItemRepository.findById(line.itemId, companyId);
      if (!item) {
        throw new NotFoundException(`Item de almoxarifado ${line.itemId} não encontrado`);
      }
    }

    return this.orderRepository.create(
      {
        id: undefined as unknown as string,
        status: 'RASCUNHO',
        companyId,
        supplierId: dto.supplierId,
        items: [],
        notes: dto.notes ?? null,
        approvedAt: null,
      },
      dto.items.map((line) => ({
        itemId: line.itemId,
        quantityOrdered: line.quantityOrdered,
        unitCost: line.unitCost,
      })),
    );
  }
}
