import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { IFuelStationRepository } from '../../domain/repositories/fuel-station.repository.interface';
import { FuelStationEntity } from '../../domain/entities/fuel-station.entity';

@Injectable()
export class PrismaFuelStationRepository implements IFuelStationRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(s: any): FuelStationEntity {
    return new FuelStationEntity(s.id, s.name, s.companyId, s.document ?? null, s.address ?? null, s.isActive);
  }

  async findById(id: string, companyId: string): Promise<FuelStationEntity | null> {
    const s = await this.prisma.fuelStation.findFirst({ where: { id, companyId } });
    return s ? this.toEntity(s) : null;
  }

  async create(station: any): Promise<FuelStationEntity> {
    const { id, ...data } = station;
    const created = await this.prisma.fuelStation.create({ data });
    return this.toEntity(created);
  }

  async list(companyId: string): Promise<FuelStationEntity[]> {
    const stations = await this.prisma.fuelStation.findMany({
      where: { companyId, isActive: true },
      orderBy: { name: 'asc' },
    });
    return stations.map((s: any) => this.toEntity(s));
  }
}
