import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { ITireInstallationRepository } from '../../domain/repositories/tire-installation.repository.interface';
import { TireInstallationEntity } from '../../domain/entities/tire-installation.entity';

@Injectable()
export class PrismaTireInstallationRepository implements ITireInstallationRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(i: any): TireInstallationEntity {
    return new TireInstallationEntity(
      i.id,
      i.tireId,
      i.vehicleId,
      i.position,
      i.kmAtInstall,
      i.companyId,
      i.installedAt,
      i.removedAt ?? null,
      i.kmAtRemoval ?? null,
    );
  }

  async findActiveByTire(tireId: string, companyId: string): Promise<TireInstallationEntity | null> {
    const i = await this.prisma.tireInstallation.findFirst({
      where: { tireId, companyId, removedAt: null },
    });
    return i ? this.toEntity(i) : null;
  }

  async findActiveByVehicleAndPosition(
    vehicleId: string,
    position: string,
    companyId: string,
  ): Promise<TireInstallationEntity | null> {
    const i = await this.prisma.tireInstallation.findFirst({
      where: { vehicleId, position, companyId, removedAt: null },
    });
    return i ? this.toEntity(i) : null;
  }

  async create(installation: TireInstallationEntity): Promise<TireInstallationEntity> {
    const created = await this.prisma.tireInstallation.create({
      data: {
        tireId: installation.tireId,
        vehicleId: installation.vehicleId,
        position: installation.position,
        kmAtInstall: installation.kmAtInstall,
        companyId: installation.companyId,
      },
    });
    return this.toEntity(created);
  }

  async update(installation: TireInstallationEntity): Promise<TireInstallationEntity> {
    const updated = await this.prisma.tireInstallation.update({
      where: { id: installation.id },
      data: {
        removedAt: installation.removedAt,
        kmAtRemoval: installation.kmAtRemoval,
      },
    });
    return this.toEntity(updated);
  }

  async listByVehicle(vehicleId: string, companyId: string): Promise<TireInstallationEntity[]> {
    const items = await this.prisma.tireInstallation.findMany({
      where: { vehicleId, companyId },
      orderBy: { installedAt: 'desc' },
    });
    return items.map((i: any) => this.toEntity(i));
  }

  async listByTire(tireId: string, companyId: string): Promise<TireInstallationEntity[]> {
    const items = await this.prisma.tireInstallation.findMany({
      where: { tireId, companyId },
      orderBy: { installedAt: 'desc' },
    });
    return items.map((i: any) => this.toEntity(i));
  }
}
