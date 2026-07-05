import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { IImplementRepository } from '../../domain/repositories/implement.repository.interface';
import { ImplementEntity } from '../../domain/entities/implement.entity';

@Injectable()
export class PrismaImplementRepository implements IImplementRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(i: any): ImplementEntity {
    return new ImplementEntity(
      i.id,
      i.plate,
      i.type,
      i.status,
      i.companyId,
      i.capacityKg ?? undefined,
      i.vehicleId ?? null,
    );
  }

  async findById(id: string, companyId: string): Promise<ImplementEntity | null> {
    const i = await this.prisma.implement.findFirst({ where: { id, companyId, deletedAt: null } });
    return i ? this.toEntity(i) : null;
  }

  async findByPlate(plate: string, companyId: string): Promise<ImplementEntity | null> {
    const i = await this.prisma.implement.findFirst({
      where: { plate: plate.toUpperCase(), companyId, deletedAt: null },
    });
    return i ? this.toEntity(i) : null;
  }

  async create(implement_: any): Promise<ImplementEntity> {
    const { id, ...data } = implement_;
    const created = await this.prisma.implement.create({ data });
    return this.toEntity(created);
  }

  async update(implement_: ImplementEntity): Promise<ImplementEntity> {
    const updated = await this.prisma.implement.update({
      where: { id: implement_.id },
      data: {
        plate: implement_.plate,
        type: implement_.type,
        capacityKg: implement_.capacityKg,
        status: implement_.status,
        vehicleId: implement_.vehicleId ?? null,
      },
    });
    return this.toEntity(updated);
  }

  async list(companyId: string): Promise<ImplementEntity[]> {
    const items = await this.prisma.implement.findMany({
      where: { companyId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
    return items.map((i: any) => this.toEntity(i));
  }

  async softDelete(id: string, companyId: string): Promise<void> {
    await this.prisma.implement.updateMany({
      where: { id, companyId },
      data: { deletedAt: new Date(), status: 'INATIVO' },
    });
  }
}
