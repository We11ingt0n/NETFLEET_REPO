import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IFuelRecordRepository, FUEL_RECORD_REPOSITORY } from '../../domain/repositories/fuel-record.repository.interface';
import { FuelRecordEntity } from '../../domain/entities/fuel-record.entity';
import { IVehicleRepository, VEHICLE_REPOSITORY } from '../../../fleet/domain/repositories/vehicle.repository.interface';
import { RegisterStockExitUseCase } from '../../../warehouse/application/use-cases/register-stock-exit.use-case';
import { CreateFuelRecordDto } from '../dto/create-fuel-record.dto';
import { PrismaService } from '../../../../shared/database/prisma.service';

/**
 * Registrar um abastecimento orquestra até três módulos:
 * - FuelRecord: cria o registro histórico, com custo calculado na entidade
 * - Vehicle: se o odômetro informado for maior que o atual, atualiza o veículo
 *   (reaproveita VehicleEntity.updateOdometer, a mesma regra "não regride" usada em Viagens)
 * - Almoxarifado (opcional): se o abastecimento veio de um tanque próprio
 *   (warehouseItemId informado), gera uma SAIDA de estoque real via
 *   RegisterStockExitUseCase — mesmo padrão de reuso já usado em Compras.
 */
@Injectable()
export class RegisterFuelEntryUseCase {
  constructor(
    @Inject(FUEL_RECORD_REPOSITORY) private readonly fuelRecordRepository: IFuelRecordRepository,
    @Inject(VEHICLE_REPOSITORY) private readonly vehicleRepository: IVehicleRepository,
    private readonly registerStockExitUseCase: RegisterStockExitUseCase,
    private readonly prisma: PrismaService,
  ) {}

  async execute(dto: CreateFuelRecordDto, companyId: string, currentUserId: string) {
    const vehicle = await this.vehicleRepository.findById(dto.vehicleId, companyId);
    if (!vehicle) throw new NotFoundException('Veículo não encontrado');

    const record = await this.fuelRecordRepository.create(
      new FuelRecordEntity(
        undefined as unknown as string,
        dto.fuelType,
        dto.liters,
        dto.pricePerLiter,
        dto.odometerKm,
        dto.isFullTank ?? true,
        companyId,
        dto.vehicleId,
        new Date(),
        dto.driverId ?? null,
        dto.stationId ?? null,
        dto.warehouseItemId ?? null,
        dto.notes ?? null,
      ),
    );

    // Atualiza o odômetro do veículo se o abastecimento trouxe uma leitura mais recente
    if (dto.odometerKm > vehicle.odometerKm) {
      vehicle.updateOdometer(dto.odometerKm); // regra "não regride" vive na entidade
      await this.vehicleRepository.update(vehicle);
    }

    // Se veio de tanque próprio controlado pelo Almoxarifado, debita o estoque
    if (dto.warehouseItemId) {
      await this.registerStockExitUseCase.execute(
        {
          itemId: dto.warehouseItemId,
          quantity: dto.liters,
          reason: `Abastecimento do veículo ${dto.vehicleId}`,
          referenceType: 'FuelRecord',
          referenceId: record.id,
        },
        companyId,
        currentUserId,
      );
    }

    await this.prisma.auditLog.create({
      data: {
        userId: currentUserId,
        action: 'FUEL_ENTRY_REGISTERED',
        entity: 'FuelRecord',
        entityId: record.id,
        metadata: { vehicleId: dto.vehicleId, liters: dto.liters, totalCost: record.totalCost },
      },
    });

    return record;
  }
}
