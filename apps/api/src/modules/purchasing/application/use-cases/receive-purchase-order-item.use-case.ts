import { Inject, Injectable } from '@nestjs/common';
import { IPurchaseOrderRepository, PURCHASE_ORDER_REPOSITORY } from '../../domain/repositories/purchase-order.repository.interface';
import { RegisterStockEntryUseCase } from '../../../warehouse/application/use-cases/register-stock-entry.use-case';
import { GetPurchaseOrderUseCase } from './get-purchase-order.use-case';
import { ReceivePurchaseOrderItemDto } from '../dto/receive-purchase-order-item.dto';
import { PrismaService } from '../../../../shared/database/prisma.service';

/**
 * Receber um item de pedido de compra orquestra Compras + Almoxarifado:
 * - PurchaseOrder: recalcula quantidade recebida e status (regra vive na entidade)
 * - Almoxarifado: gera a entrada de estoque de verdade, reaproveitando
 *   RegisterStockEntryUseCase (mesmo caso de uso usado numa entrada manual),
 *   o que já recalcula o custo médio ponderado do item automaticamente.
 */
@Injectable()
export class ReceivePurchaseOrderItemUseCase {
  constructor(
    @Inject(PURCHASE_ORDER_REPOSITORY) private readonly orderRepository: IPurchaseOrderRepository,
    private readonly getOrderUseCase: GetPurchaseOrderUseCase,
    private readonly registerStockEntryUseCase: RegisterStockEntryUseCase,
    private readonly prisma: PrismaService,
  ) {}

  async execute(
    orderId: string,
    companyId: string,
    dto: ReceivePurchaseOrderItemDto,
    currentUserId: string,
  ) {
    const order = await this.getOrderUseCase.execute(orderId, companyId);
    const orderItem = order.items.find((i) => i.id === dto.orderItemId);
    if (!orderItem) {
      throw new Error('Item não encontrado neste pedido de compra');
    }

    order.receiveItem(dto.orderItemId, dto.quantity); // regras de negócio vivem na entidade

    const updatedOrder = await this.orderRepository.update(order);

    // Gera a entrada de estoque real a partir do recebimento — reuso completo
    // do fluxo já existente no módulo de Almoxarifado.
    await this.registerStockEntryUseCase.execute(
      {
        itemId: orderItem.itemId,
        quantity: dto.quantity,
        unitCost: orderItem.unitCost,
        reason: `Recebimento do pedido de compra ${orderId}`,
      },
      companyId,
      currentUserId,
    );

    await this.prisma.auditLog.create({
      data: {
        userId: currentUserId,
        action: 'PURCHASE_ORDER_ITEM_RECEIVED',
        entity: 'PurchaseOrder',
        entityId: orderId,
        metadata: { orderItemId: dto.orderItemId, quantity: dto.quantity },
      },
    });

    return updatedOrder;
  }
}
