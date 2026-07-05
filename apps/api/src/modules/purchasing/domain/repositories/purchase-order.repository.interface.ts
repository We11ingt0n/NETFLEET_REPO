import { PurchaseOrderEntity, PurchaseOrderStatus } from '../entities/purchase-order.entity';

export const PURCHASE_ORDER_REPOSITORY = Symbol('PURCHASE_ORDER_REPOSITORY');

export interface PurchaseOrderFilter {
  status?: PurchaseOrderStatus;
  supplierId?: string;
  page?: number;
  pageSize?: number;
}

export interface IPurchaseOrderRepository {
  findById(id: string, companyId: string): Promise<PurchaseOrderEntity | null>;
  create(
    order: Omit<PurchaseOrderEntity, 'totalValue' | 'approve' | 'receiveItem' | 'cancel'>,
    itemsToCreate: Array<{ itemId: string; quantityOrdered: number; unitCost: number }>,
  ): Promise<PurchaseOrderEntity>;
  update(order: PurchaseOrderEntity): Promise<PurchaseOrderEntity>;
  list(companyId: string, filter: PurchaseOrderFilter): Promise<{ items: PurchaseOrderEntity[]; total: number }>;
}
