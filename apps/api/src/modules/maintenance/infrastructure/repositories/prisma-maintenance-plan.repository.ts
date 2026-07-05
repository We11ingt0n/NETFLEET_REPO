import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { IMaintenancePlanRepository } from '../../domain/repositories/maintenance-plan.repository.interface';
import { MaintenancePlanEntity } from '../../domain/entities/maintenance-plan.entity';

@Injectable()
export class PrismaMaintenancePlanRepository implements IMaintenancePlanRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(p: any): MaintenancePlanEntity {
    return new MaintenancePlanEntity(
      p.id,
      p.description,
      p.companyId,
      p.vehicleId,
      p.intervalKm ?? null,
      p.intervalDays ?? null,
      p.nextDueKm ?? null,
      p.nextDueDate ?? null,
      p.isActive,
    );
  }

  async findById(id: string, companyId: string): Promise<MaintenancePlanEntity | null> {
    const p = await this.prisma.maintenancePlan.findFirst({ where: { id, companyId, deletedAt: null } });
    return p ? this.toEntity(p) : null;
  }

  async create(plan: any): Promise<MaintenancePlanEntity> {
    const { id, ...data } = plan;
    const created = await this.prisma.maintenancePlan.create({ data });
    return this.toEntity(created);
  }

  async update(plan: MaintenancePlanEntity): Promise<MaintenancePlanEntity> {
    const updated = await this.prisma.maintenancePlan.update({
      where: { id: plan.id },
      data: {
        description: plan.description,
        intervalKm: plan.intervalKm,
        intervalDays: plan.intervalDays,
        nextDueKm: plan.nextDueKm,
        nextDueDate: plan.nextDueDate,
        isActive: plan.isActive,
      },
    });
    return this.toEntity(updated);
  }

  async listByVehicle(vehicleId: string, companyId: string): Promise<MaintenancePlanEntity[]> {
    const items = await this.prisma.maintenancePlan.findMany({
      where: { vehicleId, companyId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
    return items.map((p: any) => this.toEntity(p));
  }

  async softDelete(id: string, companyId: string): Promise<void> {
    await this.prisma.maintenancePlan.updateMany({
      where: { id, companyId },
      data: { deletedAt: new Date(), isActive: false },
    });
  }

  async listAllActive(companyId: string): Promise<MaintenancePlanEntity[]> {
    const items = await this.prisma.maintenancePlan.findMany({
      where: { companyId, deletedAt: null, isActive: true },
    });
    return items.map((p: any) => this.toEntity(p));
  }
}
