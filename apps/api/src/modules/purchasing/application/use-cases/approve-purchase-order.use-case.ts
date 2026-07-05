import { Inject, Injectable } from '@nestjs/common';
import { IPurchaseOrderRepository, PURCHASE_ORDER_REPOSITORY } from '../../domain/repositories/purchase-order.repository.interface';
import { GetPurchaseOrderUseCase } from './get-purchase-order.use-case';
import { PrismaService } from '../../../../shared/database/prisma.service';

@Injectable()
export class ApprovePurchaseOrderUseCase {
  constructor(
    @Inject(PURCHASE_ORDER_REPOSITORY) private readonly orderRepository: IPurchaseOrderRepository,
    private readonly getOrderUseCase: GetPurchaseOrderUseCase,
    private readonly prisma: PrismaService,
  ) {}

  async execute(id: string, companyId: string, currentUserId: string) {
    const order = await this.getOrderUseCase.execute(id, companyId);
    order.approve(); // regra "só aprova RASCUNHO com itens" vive na entidade

    const updated = await this.orderRepository.update(order);

    await this.prisma.auditLog.create({
      data: {
        userId: currentUserId,
        action: 'PURCHASE_ORDER_APPROVED',
        entity: 'PurchaseOrder',
        entityId: id,
        metadata: { totalValue: order.totalValue },
      },
    });

    return updated;
  }
}
