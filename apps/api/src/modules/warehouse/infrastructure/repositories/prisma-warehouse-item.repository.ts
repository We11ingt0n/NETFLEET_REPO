import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { IWarehouseItemRepository, WarehouseItemFilter } from '../../domain/repositories/warehouse-item.repository.interface';
import { WarehouseItemEntity } from '../../domain/entities/warehouse-item.entity';

@Injectable()
export class PrismaWarehouseItemRepository implements IWarehouseItemRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(i: any): WarehouseItemEntity {
    return new WarehouseItemEntity(
      i.id,
      i.sku,
      i.name,
      i.unit,
      i.currentStock,
      i.averageCost,
      i.companyId,
      i.barcode ?? null,
      i.description ?? null,
      i.category ?? null,
      i.minStock,
      i.abcClass,
      i.locationId ?? null,
      i.isActive,
    );
  }

  async findById(id: string, companyId: string): Promise<WarehouseItemEntity | null> {
    const i = await this.prisma.warehouseItem.findFirst({ where: { id, companyId, deletedAt: null } });
    return i ? this.toEntity(i) : null;
  }

  async findBySku(sku: string, companyId: string): Promise<WarehouseItemEntity | null> {
    const i = await this.prisma.warehouseItem.findFirst({ where: { sku, companyId, deletedAt: null } });
    return i ? this.toEntity(i) : null;
  }

  async findByBarcode(barcode: string, companyId: string): Promise<WarehouseItemEntity | null> {
    const i = await this.prisma.warehouseItem.findFirst({ where: { barcode, companyId, deletedAt: null } });
    return i ? this.toEntity(i) : null;
  }

  async create(item: any): Promise<WarehouseItemEntity> {
    const { id, ...data } = item;
    const created = await this.prisma.warehouseItem.create({ data });
    return this.toEntity(created);
  }

  async update(item: WarehouseItemEntity): Promise<WarehouseItemEntity> {
    const updated = await this.prisma.warehouseItem.update({
      where: { id: item.id },
      data: {
        name: item.name,
        barcode: item.barcode,
        description: item.description,
        unit: item.unit,
        category: item.category,
        minStock: item.minStock,
        currentStock: item.currentStock,
        averageCost: item.averageCost,
        abcClass: item.abcClass,
        locationId: item.locationId,
        isActive: item.isActive,
      },
    });
    return this.toEntity(updated);
  }

  async list(companyId: string, filter: WarehouseItemFilter) {
    const page = filter.page ?? 1;
    const pageSize = filter.pageSize ?? 20;

    const where: any = {
      companyId,
      deletedAt: null,
      ...(filter.abcClass ? { abcClass: filter.abcClass } : {}),
      ...(filter.search
        ? {
            OR: [
              { name: { contains: filter.search, mode: 'insensitive' as const } },
              { sku: { contains: filter.search, mode: 'insensitive' as const } },
              { barcode: { contains: filter.search } },
            ],
          }
        : {}),
    };

    const [rawItems, total] = await Promise.all([
      this.prisma.warehouseItem.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { name: 'asc' },
      }),
      this.prisma.warehouseItem.count({ where }),
    ]);

    let items = rawItems.map((i: any) => this.toEntity(i));
    // Filtro "abaixo do mínimo" é regra de domínio (isBelowMinimum), aplicado em memória
    // após a busca — mantém a regra centralizada na entidade em vez de duplicá-la em SQL.
    if (filter.belowMinimum) {
      items = items.filter((i: any) => i.isBelowMinimum);
    }

    return { items, total };
  }

  async listAllActive(companyId: string): Promise<WarehouseItemEntity[]> {
    const items = await this.prisma.warehouseItem.findMany({
      where: { companyId, deletedAt: null, isActive: true },
    });
    return items.map((i: any) => this.toEntity(i));
  }

  async softDelete(id: string, companyId: string): Promise<void> {
    await this.prisma.warehouseItem.updateMany({
      where: { id, companyId },
      data: { deletedAt: new Date(), isActive: false },
    });
  }
}
