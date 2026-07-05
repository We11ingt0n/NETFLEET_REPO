import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { ITripRepository, TripFilter } from '../../domain/repositories/trip.repository.interface';
import { TripEntity } from '../../domain/entities/trip.entity';

@Injectable()
export class PrismaTripRepository implements ITripRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(t: any): TripEntity {
    return new TripEntity(
      t.id,
      t.originAddress,
      t.destinationAddress,
      t.scheduledStart,
      t.status,
      t.companyId,
      t.vehicleId,
      t.driverId,
      t.implementId ?? null,
      t.cargoDescription ?? null,
      t.cargoWeightKg ?? null,
      t.scheduledEnd ?? null,
      t.actualStart ?? null,
      t.actualEnd ?? null,
      t.startOdometerKm ?? null,
      t.endOdometerKm ?? null,
      t.distanceKm ?? null,
      t.notes ?? null,
    );
  }

  async findById(id: string, companyId: string): Promise<TripEntity | null> {
    const t = await this.prisma.trip.findFirst({ where: { id, companyId, deletedAt: null } });
    return t ? this.toEntity(t) : null;
  }

  async create(trip: any): Promise<TripEntity> {
    const { id, ...data } = trip;
    const created = await this.prisma.trip.create({ data });
    return this.toEntity(created);
  }

  async update(trip: TripEntity): Promise<TripEntity> {
    const updated = await this.prisma.trip.update({
      where: { id: trip.id },
      data: {
        originAddress: trip.originAddress,
        destinationAddress: trip.destinationAddress,
        cargoDescription: trip.cargoDescription,
        cargoWeightKg: trip.cargoWeightKg,
        scheduledStart: trip.scheduledStart,
        scheduledEnd: trip.scheduledEnd,
        actualStart: trip.actualStart,
        actualEnd: trip.actualEnd,
        startOdometerKm: trip.startOdometerKm,
        endOdometerKm: trip.endOdometerKm,
        distanceKm: trip.distanceKm,
        notes: trip.notes,
        status: trip.status,
        implementId: trip.implementId ?? null,
      },
    });
    return this.toEntity(updated);
  }

  async list(companyId: string, filter: TripFilter) {
    const page = filter.page ?? 1;
    const pageSize = filter.pageSize ?? 20;

    const where: any = {
      companyId,
      deletedAt: null,
      ...(filter.status ? { status: filter.status } : {}),
      ...(filter.driverId ? { driverId: filter.driverId } : {}),
      ...(filter.vehicleId ? { vehicleId: filter.vehicleId } : {}),
    };

    if (filter.startDateFrom || filter.startDateTo) {
      where.scheduledStart = {
        ...(filter.startDateFrom ? { gte: filter.startDateFrom } : {}),
        ...(filter.startDateTo ? { lte: filter.startDateTo } : {}),
      };
    }

    const [items, total] = await Promise.all([
      this.prisma.trip.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { scheduledStart: 'desc' },
      }),
      this.prisma.trip.count({ where }),
    ]);

    return { items: items.map((t: any) => this.toEntity(t)), total };
  }

  async softDelete(id: string, companyId: string): Promise<void> {
    await this.prisma.trip.updateMany({
      where: { id, companyId },
      data: { deletedAt: new Date() },
    });
  }

  async sumDistanceByVehicle(companyId: string, dateFrom: Date, dateTo: Date) {
    const grouped = await this.prisma.trip.groupBy({
      by: ['vehicleId'],
      where: { companyId, status: 'CONCLUIDA', actualEnd: { gte: dateFrom, lte: dateTo } },
      _sum: { distanceKm: true },
    });
    return grouped.map((g: any) => ({ vehicleId: g.vehicleId, totalDistanceKm: g._sum.distanceKm ?? 0 }));
  }
}
