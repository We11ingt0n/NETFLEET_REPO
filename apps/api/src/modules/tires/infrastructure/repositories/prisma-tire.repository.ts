import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { ITireRepository, TireFilter } from '../../domain/repositories/tire.repository.interface';
import { TireEntity } from '../../domain/entities/tire.entity';

@Injectable()
export class PrismaTireRepository implements ITireRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(t: any): TireEntity {
    return new TireEntity(
      t.id,
      t.serialNumber,
      t.brand,
      t.model,
      t.size,
      t.purchaseCost,
      t.purchaseDate,
      t.status,
      t.companyId,
      t.retreadCount,
      t.totalLifeKm,
    );
  }

  async findById(id: string, companyId: string): Promise<TireEntity | null> {
    const t = await this.prisma.tire.findFirst({ where: { id, companyId, deletedAt: null } });
    return t ? this.toEntity(t) : null;
  }

  async findBySerialNumber(serialNumber: string, companyId: string): Promise<TireEntity | null> {
    const t = await this.prisma.tire.findFirst({ where: { serialNumber, companyId, deletedAt: null } });
    return t ? this.toEntity(t) : null;
  }

  async create(tire: any): Promise<TireEntity> {
    const { id, ...data } = tire;
    const created = await this.prisma.tire.create({ data });
    return this.toEntity(created);
  }

  async update(tire: TireEntity): Promise<TireEntity> {
    const updated = await this.prisma.tire.update({
      where: { id: tire.id },
      data: {
        brand: tire.brand,
        model: tire.model,
        size: tire.size,
        status: tire.status,
        retreadCount: tire.retreadCount,
        totalLifeKm: tire.totalLifeKm,
      },
    });
    return this.toEntity(updated);
  }

  async list(companyId: string, filter: TireFilter) {
    const page = filter.page ?? 1;
    const pageSize = filter.pageSize ?? 20;

    const where: any = {
      companyId,
      deletedAt: null,
      ...(filter.status ? { status: filter.status } : {}),
      ...(filter.search
        ? {
            OR: [
              { serialNumber: { contains: filter.search, mode: 'insensitive' as const } },
              { brand: { contains: filter.search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.tire.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.tire.count({ where }),
    ]);

    return { items: items.map((t: any) => this.toEntity(t)), total };
  }
}
