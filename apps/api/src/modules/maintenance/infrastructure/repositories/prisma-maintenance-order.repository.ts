import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { IMaintenanceOrderRepository, MaintenanceOrderFilter } from '../../domain/repositories/maintenance-order.repository.interface';
import { MaintenanceOrderEntity } from '../../domain/entities/maintenance-order.entity';
import { MaintenanceItemEntity } from '../../domain/entities/maintenance-item.entity';

@Injectable()
export class PrismaMaintenanceOrderRepository implements IMaintenanceOrderRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(o: any): MaintenanceOrderEntity {
    const items = (o.items ?? []).map(
      (i: any) => new MaintenanceItemEntity(i.id, i.name, i.quantity, i.unitCost, i.orderId),
    );
    return new MaintenanceOrderEntity(
      o.id,
      o.type,
      o.problemDescription,
      o.status,
      o.companyId,
      o.vehicleId,
      o.planId ?? null,
      o.mechanicName ?? null,
      o.openedAt,
      o.startedAt ?? null,
      o.completedAt ?? null,
      o.odometerKm ?? null,
      o.totalCost,
      o.notes ?? null,
      items,
    );
  }

  private readonly includeItems = { items: true };

  async findById(id: string, companyId: string): Promise<MaintenanceOrderEntity | null> {
    const o = await this.prisma.maintenanceOrder.findFirst({
      where: { id, companyId, deletedAt: null },
      include: this.includeItems,
    });
    return o ? this.toEntity(o) : null;
  }

  async findOpenByVehicle(vehicleId: string, companyId: string): Promise<MaintenanceOrderEntity | null> {
    const o = await this.prisma.maintenanceOrder.findFirst({
      where: {
        vehicleId,
        companyId,
        deletedAt: null,
        status: { in: ['ABERTA', 'EM_EXECUCAO'] },
      },
      include: this.includeItems,
    });
    return o ? this.toEntity(o) : null;
  }

  async create(order: any): Promise<MaintenanceOrderEntity> {
    const { id, items, ...data } = order;
    const created = await this.prisma.maintenanceOrder.create({
      data,
      include: this.includeItems,
    });
    return this.toEntity(created);
  }

  async update(order: MaintenanceOrderEntity): Promise<MaintenanceOrderEntity> {
    // Sincroniza itens: cria os que ainda não têm id persistido (undefined),
    // mantendo o padrão "entidade de domínio no comando, Prisma na execução".
    const newItems = order.items.filter((i) => !i.id || i.id === (undefined as unknown as string));

    const updated = await this.prisma.maintenanceOrder.update({
      where: { id: order.id },
      data: {
        type: order.type,
        problemDescription: order.problemDescription,
        status: order.status,
        mechanicName: order.mechanicName,
        startedAt: order.startedAt,
        completedAt: order.completedAt,
        totalCost: order.totalCost,
        notes: order.notes,
        ...(newItems.length > 0
          ? {
              items: {
                create: newItems.map((i) => ({
                  name: i.name,
                  quantity: i.quantity,
                  unitCost: i.unitCost,
                })),
              },
            }
          : {}),
      },
      include: this.includeItems,
    });
    return this.toEntity(updated);
  }

  async list(companyId: string, filter: MaintenanceOrderFilter) {
    const page = filter.page ?? 1;
    const pageSize = filter.pageSize ?? 20;

    const where = {
      companyId,
      deletedAt: null,
      ...(filter.status ? { status: filter.status } : {}),
      ...(filter.vehicleId ? { vehicleId: filter.vehicleId } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.maintenanceOrder.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { openedAt: 'desc' },
        include: this.includeItems,
      }),
      this.prisma.maintenanceOrder.count({ where }),
    ]);

    return { items: items.map((o: any) => this.toEntity(o)), total };
  }

  async sumCostByVehicle(companyId: string, dateFrom: Date, dateTo: Date) {
    const grouped = await this.prisma.maintenanceOrder.groupBy({
      by: ['vehicleId'],
      where: { companyId, status: 'CONCLUIDA', completedAt: { gte: dateFrom, lte: dateTo } },
      _sum: { totalCost: true },
    });
    return grouped.map((g: any) => ({ vehicleId: g.vehicleId, totalCost: g._sum.totalCost ?? 0 }));
  }
}
