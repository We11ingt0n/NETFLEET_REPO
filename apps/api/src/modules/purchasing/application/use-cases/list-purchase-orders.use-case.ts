import { Inject, Injectable } from '@nestjs/common';
import { IPurchaseOrderRepository, PURCHASE_ORDER_REPOSITORY, PurchaseOrderFilter } from '../../domain/repositories/purchase-order.repository.interface';

@Injectable()
export class ListPurchaseOrdersUseCase {
  constructor(
    @Inject(PURCHASE_ORDER_REPOSITORY) private readonly orderRepository: IPurchaseOrderRepository,
  ) {}

  execute(companyId: string, filter: PurchaseOrderFilter) {
    return this.orderRepository.list(companyId, filter);
  }
}
