import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { IPurchaseOrderRepository, PurchaseOrderFilter } from '../../domain/repositories/purchase-order.repository.interface';
import { PurchaseOrderEntity } from '../../domain/entities/purchase-order.entity';
import { PurchaseOrderItemEntity } from '../../domain/entities/purchase-order-item.entity';

@Injectable()
export class PrismaPurchaseOrderRepository implements IPurchaseOrderRepository {
  constructor(private readonly prisma: PrismaService) {}

  private readonly includeItems = { items: true };

  private toEntity(o: any): PurchaseOrderEntity {
    const items = (o.items ?? []).map(
      (i: any) =>
        new PurchaseOrderItemEntity(i.id, i.itemId, i.orderId, i.quantityOrdered, i.unitCost, i.quantityReceived),
    );
    return new PurchaseOrderEntity(o.id, o.status, o.companyId, o.supplierId, items, o.notes ?? null, o.approvedAt ?? null);
  }

  async findById(id: string, companyId: string): Promise<PurchaseOrderEntity | null> {
    const o = await this.prisma.purchaseOrder.findFirst({
      where: { id, companyId, deletedAt: null },
      include: this.includeItems,
    });
    return o ? this.toEntity(o) : null;
  }

  async create(
    order: any,
    itemsToCreate: Array<{ itemId: string; quantityOrdered: number; unitCost: number }>,
  ): Promise<PurchaseOrderEntity> {
    const created = await this.prisma.purchaseOrder.create({
      data: {
        status: order.status,
        companyId: order.companyId,
        supplierId: order.supplierId,
        notes: order.notes,
        items: {
          create: itemsToCreate.map((line) => ({
            itemId: line.itemId,
            quantityOrdered: line.quantityOrdered,
            unitCost: line.unitCost,
          })),
        },
      },
      include: this.includeItems,
    });
    return this.toEntity(created);
  }

  async update(order: PurchaseOrderEntity): Promise<PurchaseOrderEntity> {
    // Atualiza os campos do pedido e sincroniza a quantidade recebida de cada item
    // (a criação de novos itens não acontece aqui — só em create()).
    await this.prisma.$transaction([
      this.prisma.purchaseOrder.update({
        where: { id: order.id },
        data: {
          status: order.status,
          notes: order.notes,
          approvedAt: order.approvedAt,
        },
      }),
      ...order.items.map((item) =>
        this.prisma.purchaseOrderItem.update({
          where: { id: item.id },
          data: { quantityReceived: item.quantityReceived },
        }),
      ),
    ]);

    const updated = await this.prisma.purchaseOrder.findUniqueOrThrow({
      where: { id: order.id },
      include: this.includeItems,
    });
    return this.toEntity(updated);
  }

  async list(companyId: string, filter: PurchaseOrderFilter) {
    const page = filter.page ?? 1;
    const pageSize = filter.pageSize ?? 20;

    const where = {
      companyId,
      deletedAt: null,
      ...(filter.status ? { status: filter.status } : {}),
      ...(filter.supplierId ? { supplierId: filter.supplierId } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.purchaseOrder.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: this.includeItems,
      }),
      this.prisma.purchaseOrder.count({ where }),
    ]);

    return { items: items.map((o: any) => this.toEntity(o)), total };
  }
}
