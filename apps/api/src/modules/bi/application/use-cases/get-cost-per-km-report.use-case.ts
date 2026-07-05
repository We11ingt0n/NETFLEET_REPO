import { Inject, Injectable } from '@nestjs/common';
import { IFuelRecordRepository, FUEL_RECORD_REPOSITORY } from '../../../fuel/domain/repositories/fuel-record.repository.interface';
import { IMaintenanceOrderRepository, MAINTENANCE_ORDER_REPOSITORY } from '../../../maintenance/domain/repositories/maintenance-order.repository.interface';
import { ITollExpenseRepository, TOLL_EXPENSE_REPOSITORY } from '../../../tolls/domain/repositories/toll-expense.repository.interface';
import { ITripRepository, TRIP_REPOSITORY } from '../../../trips/domain/repositories/trip.repository.interface';

export interface VehicleCostPerKm {
  vehicleId: string;
  distanceKm: number;
  fuelCost: number;
  maintenanceCost: number;
  tollCost: number;
  totalCost: number;
  costPerKm: number | null;
}

/**
 * Consolida o custo operacional (OPEX) por km rodado, por veículo, num período:
 * combustível + manutenção concluída + pedágio, dividido pela distância percorrida
 * em viagens concluídas no mesmo período.
 *
 * Pneus ficam de fora deste indicador de propósito: são investimento (CAPEX),
 * e misturá-los ao custo recorrente distorceria a comparação entre veículos.
 */
@Injectable()
export class GetCostPerKmReportUseCase {
  constructor(
    @Inject(FUEL_RECORD_REPOSITORY) private readonly fuelRecordRepository: IFuelRecordRepository,
    @Inject(MAINTENANCE_ORDER_REPOSITORY) private readonly maintenanceOrderRepository: IMaintenanceOrderRepository,
    @Inject(TOLL_EXPENSE_REPOSITORY) private readonly tollExpenseRepository: ITollExpenseRepository,
    @Inject(TRIP_REPOSITORY) private readonly tripRepository: ITripRepository,
  ) {}

  async execute(companyId: string, dateFrom: Date, dateTo: Date, vehicleId?: string) {
    const [fuelByVehicle, maintenanceByVehicle, tollByVehicle, distanceByVehicle] = await Promise.all([
      this.fuelRecordRepository.sumCostByVehicle(companyId, dateFrom, dateTo),
      this.maintenanceOrderRepository.sumCostByVehicle(companyId, dateFrom, dateTo),
      this.tollExpenseRepository.sumAmountByVehicle(companyId, dateFrom, dateTo),
      this.tripRepository.sumDistanceByVehicle(companyId, dateFrom, dateTo),
    ]);

    const vehicleIds = new Set<string>([
      ...fuelByVehicle.map((v) => v.vehicleId),
      ...maintenanceByVehicle.map((v) => v.vehicleId),
      ...tollByVehicle.map((v) => v.vehicleId),
      ...distanceByVehicle.map((v) => v.vehicleId),
    ]);

    const fuelMap = new Map(fuelByVehicle.map((v) => [v.vehicleId, v.totalCost]));
    const maintenanceMap = new Map(maintenanceByVehicle.map((v) => [v.vehicleId, v.totalCost]));
    const tollMap = new Map(tollByVehicle.map((v) => [v.vehicleId, v.totalAmount]));
    const distanceMap = new Map(distanceByVehicle.map((v) => [v.vehicleId, v.totalDistanceKm]));

    let results: VehicleCostPerKm[] = Array.from(vehicleIds).map((id) => {
      const fuelCost = fuelMap.get(id) ?? 0;
      const maintenanceCost = maintenanceMap.get(id) ?? 0;
      const tollCost = tollMap.get(id) ?? 0;
      const distanceKm = distanceMap.get(id) ?? 0;
      const totalCost = fuelCost + maintenanceCost + tollCost;

      return {
        vehicleId: id,
        distanceKm,
        fuelCost,
        maintenanceCost,
        tollCost,
        totalCost,
        costPerKm: distanceKm > 0 ? totalCost / distanceKm : null,
      };
    });

    if (vehicleId) {
      results = results.filter((r) => r.vehicleId === vehicleId);
    }

    // Ranking: veículos mais caros por km primeiro (null = sem dado de km, vai ao final)
    results.sort((a, b) => (b.costPerKm ?? -1) - (a.costPerKm ?? -1));

    const fleetTotalCost = results.reduce((sum, r) => sum + r.totalCost, 0);
    const fleetTotalDistance = results.reduce((sum, r) => sum + r.distanceKm, 0);

    return {
      dateFrom,
      dateTo,
      vehicles: results,
      fleetTotalCost,
      fleetTotalDistance,
      fleetCostPerKm: fleetTotalDistance > 0 ? fleetTotalCost / fleetTotalDistance : null,
    };
  }
}
