import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { ISupplierRepository } from '../../domain/repositories/supplier.repository.interface';
import { SupplierEntity } from '../../domain/entities/supplier.entity';

@Injectable()
export class PrismaSupplierRepository implements ISupplierRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(s: any): SupplierEntity {
    return new SupplierEntity(
      s.id,
      s.name,
      s.document,
      s.companyId,
      s.email ?? null,
      s.phone ?? null,
      s.address ?? null,
      s.isActive,
    );
  }

  async findById(id: string, companyId: string): Promise<SupplierEntity | null> {
    const s = await this.prisma.supplier.findFirst({ where: { id, companyId, deletedAt: null } });
    return s ? this.toEntity(s) : null;
  }

  async findByDocument(document: string, companyId: string): Promise<SupplierEntity | null> {
    const s = await this.prisma.supplier.findFirst({ where: { document, companyId, deletedAt: null } });
    return s ? this.toEntity(s) : null;
  }

  async create(supplier: any): Promise<SupplierEntity> {
    const { id, ...data } = supplier;
    const created = await this.prisma.supplier.create({ data });
    return this.toEntity(created);
  }

  async update(supplier: SupplierEntity): Promise<SupplierEntity> {
    const updated = await this.prisma.supplier.update({
      where: { id: supplier.id },
      data: {
        name: supplier.name,
        email: supplier.email,
        phone: supplier.phone,
        address: supplier.address,
        isActive: supplier.isActive,
      },
    });
    return this.toEntity(updated);
  }

  async list(companyId: string): Promise<SupplierEntity[]> {
    const suppliers = await this.prisma.supplier.findMany({
      where: { companyId, deletedAt: null },
      orderBy: { name: 'asc' },
    });
    return suppliers.map((s: any) => this.toEntity(s));
  }
}
