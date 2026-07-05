import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { IFuelRecordRepository, FuelRecordFilter } from '../../domain/repositories/fuel-record.repository.interface';
import { FuelRecordEntity } from '../../domain/entities/fuel-record.entity';

@Injectable()
export class PrismaFuelRecordRepository implements IFuelRecordRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(r: any): FuelRecordEntity {
    return new FuelRecordEntity(
      r.id,
      r.fuelType,
      r.liters,
      r.pricePerLiter,
      r.odometerKm,
      r.isFullTank,
      r.companyId,
      r.vehicleId,
      r.createdAt,
      r.driverId ?? null,
      r.stationId ?? null,
      r.warehouseItemId ?? null,
      r.notes ?? null,
    );
  }

  async create(record: FuelRecordEntity): Promise<FuelRecordEntity> {
    const created = await this.prisma.fuelRecord.create({
      data: {
        fuelType: record.fuelType,
        liters: record.liters,
        pricePerLiter: record.pricePerLiter,
        totalCost: record.totalCost,
        odometerKm: record.odometerKm,
        isFullTank: record.isFullTank,
        companyId: record.companyId,
        vehicleId: record.vehicleId,
        driverId: record.driverId,
        stationId: record.stationId,
        warehouseItemId: record.warehouseItemId,
        notes: record.notes,
      },
    });
    return this.toEntity(created);
  }

  async list(companyId: string, filter: FuelRecordFilter) {
    const page = filter.page ?? 1;
    const pageSize = filter.pageSize ?? 20;

    const where: any = {
      companyId,
      ...(filter.vehicleId ? { vehicleId: filter.vehicleId } : {}),
      ...(filter.driverId ? { driverId: filter.driverId } : {}),
    };

    if (filter.dateFrom || filter.dateTo) {
      where.createdAt = {
        ...(filter.dateFrom ? { gte: filter.dateFrom } : {}),
        ...(filter.dateTo ? { lte: filter.dateTo } : {}),
      };
    }

    const [items, total] = await Promise.all([
      this.prisma.fuelRecord.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.fuelRecord.count({ where }),
    ]);

    return { items: items.map((r: any) => this.toEntity(r)), total };
  }

  async listByVehicleOrderedByOdometer(vehicleId: string, companyId: string): Promise<FuelRecordEntity[]> {
    const records = await this.prisma.fuelRecord.findMany({
      where: { vehicleId, companyId },
      orderBy: { odometerKm: 'asc' },
    });
    return records.map((r: any) => this.toEntity(r));
  }

  async sumCostByVehicle(companyId: string, dateFrom: Date, dateTo: Date) {
    const grouped = await this.prisma.fuelRecord.groupBy({
      by: ['vehicleId'],
      where: { companyId, createdAt: { gte: dateFrom, lte: dateTo } },
      _sum: { totalCost: true },
    });
    return grouped.map((g: any) => ({ vehicleId: g.vehicleId, totalCost: g._sum.totalCost ?? 0 }));
  }
}
