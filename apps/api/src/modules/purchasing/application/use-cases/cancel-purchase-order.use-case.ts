import { Inject, Injectable } from '@nestjs/common';
import { IPurchaseOrderRepository, PURCHASE_ORDER_REPOSITORY } from '../../domain/repositories/purchase-order.repository.interface';
import { GetPurchaseOrderUseCase } from './get-purchase-order.use-case';

@Injectable()
export class CancelPurchaseOrderUseCase {
  constructor(
    @Inject(PURCHASE_ORDER_REPOSITORY) private readonly orderRepository: IPurchaseOrderRepository,
    private readonly getOrderUseCase: GetPurchaseOrderUseCase,
  ) {}

  async execute(id: string, companyId: string) {
    const order = await this.getOrderUseCase.execute(id, companyId);
    order.cancel(); // regra "não cancela pedido já recebido" vive na entidade
    return this.orderRepository.update(order);
  }
}
