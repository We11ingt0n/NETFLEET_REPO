import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { IStockMovementRepository, StockMovementFilter } from '../../domain/repositories/stock-movement.repository.interface';
import { StockMovementEntity } from '../../domain/entities/stock-movement.entity';

@Injectable()
export class PrismaStockMovementRepository implements IStockMovementRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(m: any): StockMovementEntity {
    return new StockMovementEntity(
      m.id,
      m.type,
      m.quantity,
      m.unitCost,
      m.itemId,
      m.companyId,
      m.reason ?? null,
      m.referenceType ?? null,
      m.referenceId ?? null,
      m.createdById ?? null,
      m.createdAt,
    );
  }

  async create(movement: StockMovementEntity): Promise<StockMovementEntity> {
    const created = await this.prisma.stockMovement.create({
      data: {
        type: movement.type,
        quantity: movement.quantity,
        unitCost: movement.unitCost,
        itemId: movement.itemId,
        companyId: movement.companyId,
        reason: movement.reason,
        referenceType: movement.referenceType,
        referenceId: movement.referenceId,
        createdById: movement.createdById,
      },
    });
    return this.toEntity(created);
  }

  async list(companyId: string, filter: StockMovementFilter) {
    const page = filter.page ?? 1;
    const pageSize = filter.pageSize ?? 20;

    const where = {
      companyId,
      ...(filter.itemId ? { itemId: filter.itemId } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.stockMovement.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.stockMovement.count({ where }),
    ]);

    return { items: items.map((m: any) => this.toEntity(m)), total };
  }

  async sumExitValueByItem(companyId: string, sinceDate: Date) {
    // O valor por item é quantity * unitCost de cada movimentação, por isso a soma
    // é feita em memória (groupBy do Prisma não multiplica duas colunas entre si).
    const movements = await this.prisma.stockMovement.findMany({
      where: { companyId, type: 'SAIDA', createdAt: { gte: sinceDate } },
      select: { itemId: true, quantity: true, unitCost: true },
    });

    const totals = new Map<string, number>();
    for (const m of movements) {
      const value = m.quantity * m.unitCost;
      totals.set(m.itemId, (totals.get(m.itemId) ?? 0) + value);
    }

    return Array.from(totals.entries()).map(([itemId, totalValue]) => ({ itemId, totalValue }));
  }
}
