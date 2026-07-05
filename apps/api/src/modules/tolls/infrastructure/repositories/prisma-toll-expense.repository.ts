import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { ITollExpenseRepository, TollExpenseFilter } from '../../domain/repositories/toll-expense.repository.interface';
import { TollExpenseEntity } from '../../domain/entities/toll-expense.entity';

@Injectable()
export class PrismaTollExpenseRepository implements ITollExpenseRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(e: any): TollExpenseEntity {
    return new TollExpenseEntity(
      e.id,
      e.plazaName,
      e.amount,
      e.paymentMethod,
      e.companyId,
      e.vehicleId,
      e.occurredAt,
      e.highway ?? null,
      e.tripId ?? null,
      e.notes ?? null,
    );
  }

  async create(expense: TollExpenseEntity): Promise<TollExpenseEntity> {
    const created = await this.prisma.tollExpense.create({
      data: {
        plazaName: expense.plazaName,
        highway: expense.highway,
        amount: expense.amount,
        paymentMethod: expense.paymentMethod,
        companyId: expense.companyId,
        vehicleId: expense.vehicleId,
        tripId: expense.tripId,
        notes: expense.notes,
      },
    });
    return this.toEntity(created);
  }

  async list(companyId: string, filter: TollExpenseFilter) {
    const page = filter.page ?? 1;
    const pageSize = filter.pageSize ?? 20;

    const where: any = {
      companyId,
      ...(filter.vehicleId ? { vehicleId: filter.vehicleId } : {}),
      ...(filter.tripId ? { tripId: filter.tripId } : {}),
    };

    if (filter.dateFrom || filter.dateTo) {
      where.occurredAt = {
        ...(filter.dateFrom ? { gte: filter.dateFrom } : {}),
        ...(filter.dateTo ? { lte: filter.dateTo } : {}),
      };
    }

    const [items, total] = await Promise.all([
      this.prisma.tollExpense.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { occurredAt: 'desc' },
      }),
      this.prisma.tollExpense.count({ where }),
    ]);

    return { items: items.map((e: any) => this.toEntity(e)), total };
  }

  async sumAmountByVehicle(companyId: string, dateFrom: Date, dateTo: Date) {
    const expenses = await this.prisma.tollExpense.findMany({
      where: { companyId, occurredAt: { gte: dateFrom, lte: dateTo } },
      select: { vehicleId: true, amount: true },
    });

    const totals = new Map<string, number>();
    for (const e of expenses) {
      totals.set(e.vehicleId, (totals.get(e.vehicleId) ?? 0) + e.amount);
    }

    return Array.from(totals.entries()).map(([vehicleId, totalAmount]) => ({ vehicleId, totalAmount }));
  }
}
