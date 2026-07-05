import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IPurchaseOrderRepository, PURCHASE_ORDER_REPOSITORY } from '../../domain/repositories/purchase-order.repository.interface';
import { PurchaseOrderEntity } from '../../domain/entities/purchase-order.entity';

@Injectable()
export class GetPurchaseOrderUseCase {
  constructor(
    @Inject(PURCHASE_ORDER_REPOSITORY) private readonly orderRepository: IPurchaseOrderRepository,
  ) {}

  async execute(id: string, companyId: string): Promise<PurchaseOrderEntity> {
    const order = await this.orderRepository.findById(id, companyId);
    if (!order) {
      throw new NotFoundException('Pedido de compra não encontrado');
    }
    return order;
  }
}
