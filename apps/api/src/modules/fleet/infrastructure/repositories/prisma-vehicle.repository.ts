import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { IVehicleRepository, VehicleFilter } from '../../domain/repositories/vehicle.repository.interface';
import { VehicleEntity } from '../../domain/entities/vehicle.entity';

@Injectable()
export class PrismaVehicleRepository implements IVehicleRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(v: any): VehicleEntity {
    return new VehicleEntity(
      v.id,
      v.plate,
      v.renavam,
      v.chassis,
      v.brand,
      v.model,
      v.manufactureYear,
      v.modelYear,
      v.type,
      v.fuelType,
      v.odometerKm,
      v.status,
      v.companyId,
      v.capacityKg ?? undefined,
    );
  }

  async findById(id: string, companyId: string): Promise<VehicleEntity | null> {
    const v = await this.prisma.vehicle.findFirst({ where: { id, companyId, deletedAt: null } });
    return v ? this.toEntity(v) : null;
  }

  async findByPlate(plate: string, companyId: string): Promise<VehicleEntity | null> {
    const v = await this.prisma.vehicle.findFirst({
      where: { plate: plate.toUpperCase(), companyId, deletedAt: null },
    });
    return v ? this.toEntity(v) : null;
  }

  async findByRenavam(renavam: string, companyId: string): Promise<VehicleEntity | null> {
    const v = await this.prisma.vehicle.findFirst({ where: { renavam, companyId, deletedAt: null } });
    return v ? this.toEntity(v) : null;
  }

  async create(vehicle: any): Promise<VehicleEntity> {
    const { id, ...data } = vehicle;
    const created = await this.prisma.vehicle.create({ data });
    return this.toEntity(created);
  }

  async update(vehicle: VehicleEntity): Promise<VehicleEntity> {
    const updated = await this.prisma.vehicle.update({
      where: { id: vehicle.id },
      data: {
        plate: vehicle.plate,
        brand: vehicle.brand,
        model: vehicle.model,
        manufactureYear: vehicle.manufactureYear,
        modelYear: vehicle.modelYear,
        type: vehicle.type,
        fuelType: vehicle.fuelType,
        capacityKg: vehicle.capacityKg,
        odometerKm: vehicle.odometerKm,
        status: vehicle.status,
      },
    });
    return this.toEntity(updated);
  }

  async list(companyId: string, filter: VehicleFilter) {
    const page = filter.page ?? 1;
    const pageSize = filter.pageSize ?? 20;

    const where = {
      companyId,
      deletedAt: null,
      ...(filter.status ? { status: filter.status } : {}),
      ...(filter.type ? { type: filter.type } : {}),
      ...(filter.search
        ? { plate: { contains: filter.search.toUpperCase(), mode: 'insensitive' as const } }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.vehicle.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.vehicle.count({ where }),
    ]);

    return { items: items.map((v: any) => this.toEntity(v)), total };
  }

  async softDelete(id: string, companyId: string): Promise<void> {
    await this.prisma.vehicle.updateMany({
      where: { id, companyId },
      data: { deletedAt: new Date(), status: 'INATIVO' },
    });
  }

  async countByStatus(companyId: string): Promise<Record<string, number>> {
    const grouped = await this.prisma.vehicle.groupBy({
      by: ['status'],
      where: { companyId, deletedAt: null },
      _count: { _all: true },
    });

    const result: Record<string, number> = { ATIVO: 0, EM_MANUTENCAO: 0, INATIVO: 0, VENDIDO: 0 };
    for (const g of grouped) {
      result[g.status] = g._count._all;
    }
    return result as any;
  }
}
