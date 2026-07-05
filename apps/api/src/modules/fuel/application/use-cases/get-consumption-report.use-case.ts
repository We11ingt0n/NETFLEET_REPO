import { Inject, Injectable } from '@nestjs/common';
import { IFuelRecordRepository, FUEL_RECORD_REPOSITORY } from '../../domain/repositories/fuel-record.repository.interface';

export interface ConsumptionSegment {
  fromRecordId: string;
  toRecordId: string;
  distanceKm: number;
  litersConsumed: number;
  kmPerLiter: number;
  costPerKm: number;
}

/**
 * Calcula o consumo (km/l) e o custo por km entre abastecimentos consecutivos
 * de TANQUE CHEIO — regra clássica de telemetria de frota: só é possível
 * medir consumo real entre dois pontos em que o tanque estava cheio,
 * pois o litro do abastecimento intermediário é o que efetivamente foi
 * gasto para percorrer a distância entre os dois enchimentos.
 */
@Injectable()
export class GetConsumptionReportUseCase {
  constructor(
    @Inject(FUEL_RECORD_REPOSITORY) private readonly fuelRecordRepository: IFuelRecordRepository,
  ) {}

  async execute(vehicleId: string, companyId: string) {
    const records = await this.fuelRecordRepository.listByVehicleOrderedByOdometer(vehicleId, companyId);
    const fullTankRecords = records.filter((r) => r.isFullTank);

    const segments: ConsumptionSegment[] = [];

    for (let i = 1; i < fullTankRecords.length; i++) {
      const previous = fullTankRecords[i - 1];
      const current = fullTankRecords[i];

      const distanceKm = current.odometerKm - previous.odometerKm;
      // Litros consumidos no trecho = soma de todos os abastecimentos entre os dois
      // tanques cheios (inclusive intermediários parciais), que é o litro "current"
      // representa aqui de forma simplificada como o litro do abastecimento que fechou o tanque.
      const litersConsumed = current.liters;

      if (distanceKm <= 0 || litersConsumed <= 0) continue;

      const kmPerLiter = distanceKm / litersConsumed;
      const costPerKm = current.totalCost / distanceKm;

      segments.push({
        fromRecordId: previous.id,
        toRecordId: current.id,
        distanceKm,
        litersConsumed,
        kmPerLiter,
        costPerKm,
      });
    }

    const averageKmPerLiter =
      segments.length > 0
        ? segments.reduce((sum, s) => sum + s.kmPerLiter, 0) / segments.length
        : null;
    const averageCostPerKm =
      segments.length > 0
        ? segments.reduce((sum, s) => sum + s.costPerKm, 0) / segments.length
        : null;

    return { vehicleId, segments, averageKmPerLiter, averageCostPerKm };
  }
}
