import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { IDriverRepository, DriverFilter } from '../../domain/repositories/driver.repository.interface';
import { DriverEntity } from '../../domain/entities/driver.entity';

@Injectable()
export class PrismaDriverRepository implements IDriverRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(d: any): DriverEntity {
    return new DriverEntity(
      d.id,
      d.name,
      d.cpf,
      d.phone,
      d.birthDate,
      d.admissionDate,
      d.cnhNumber,
      d.cnhCategory,
      d.cnhExpiration,
      d.status,
      d.companyId,
      d.userId ?? null,
      d.currentVehicleId ?? null,
    );
  }

  async findById(id: string, companyId: string): Promise<DriverEntity | null> {
    const d = await this.prisma.driver.findFirst({ where: { id, companyId, deletedAt: null } });
    return d ? this.toEntity(d) : null;
  }

  async findByCpf(cpf: string, companyId: string): Promise<DriverEntity | null> {
    const d = await this.prisma.driver.findFirst({ where: { cpf, companyId, deletedAt: null } });
    return d ? this.toEntity(d) : null;
  }

  async findByCnhNumber(cnhNumber: string, companyId: string): Promise<DriverEntity | null> {
    const d = await this.prisma.driver.findFirst({ where: { cnhNumber, companyId, deletedAt: null } });
    return d ? this.toEntity(d) : null;
  }

  async findByUserId(userId: string, companyId: string): Promise<DriverEntity | null> {
    const d = await this.prisma.driver.findFirst({ where: { userId, companyId, deletedAt: null } });
    return d ? this.toEntity(d) : null;
  }

  async create(driver: any): Promise<DriverEntity> {
    const { id, ...data } = driver;
    const created = await this.prisma.driver.create({ data });
    return this.toEntity(created);
  }

  async update(driver: DriverEntity): Promise<DriverEntity> {
    const updated = await this.prisma.driver.update({
      where: { id: driver.id },
      data: {
        name: driver.name,
        phone: driver.phone,
        birthDate: driver.birthDate,
        admissionDate: driver.admissionDate,
        cnhCategory: driver.cnhCategory,
        cnhExpiration: driver.cnhExpiration,
        status: driver.status,
        userId: driver.userId ?? null,
        currentVehicleId: driver.currentVehicleId ?? null,
      },
    });
    return this.toEntity(updated);
  }

  async list(companyId: string, filter: DriverFilter) {
    const page = filter.page ?? 1;
    const pageSize = filter.pageSize ?? 20;

    const where: any = {
      companyId,
      deletedAt: null,
      ...(filter.status ? { status: filter.status } : {}),
      ...(filter.search
        ? {
            OR: [
              { name: { contains: filter.search, mode: 'insensitive' as const } },
              { cpf: { contains: filter.search } },
            ],
          }
        : {}),
    };

    if (filter.cnhExpiringInDays) {
      const limit = new Date();
      limit.setDate(limit.getDate() + filter.cnhExpiringInDays);
      where.cnhExpiration = { lte: limit, gte: new Date() };
    }

    const [items, total] = await Promise.all([
      this.prisma.driver.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.driver.count({ where }),
    ]);

    return { items: items.map((d: any) => this.toEntity(d)), total };
  }

  async softDelete(id: string, companyId: string): Promise<void> {
    await this.prisma.driver.updateMany({
      where: { id, companyId },
      data: { deletedAt: new Date(), status: 'INATIVO' },
    });
  }
}
