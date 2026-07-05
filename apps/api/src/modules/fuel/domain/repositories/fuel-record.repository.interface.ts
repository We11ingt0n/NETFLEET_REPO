import { FuelRecordEntity } from '../entities/fuel-record.entity';

export const FUEL_RECORD_REPOSITORY = Symbol('FUEL_RECORD_REPOSITORY');

export interface FuelRecordFilter {
  vehicleId?: string;
  driverId?: string;
  dateFrom?: Date;
  dateTo?: Date;
  page?: number;
  pageSize?: number;
}

export interface IFuelRecordRepository {
  create(record: Omit<FuelRecordEntity, 'totalCost'>): Promise<FuelRecordEntity>;
  list(companyId: string, filter: FuelRecordFilter): Promise<{ items: FuelRecordEntity[]; total: number }>;
  /**
   * Retorna os abastecimentos de um veículo ordenados por odômetro crescente,
   * usado para o cálculo de consumo (km/l) entre tanques cheios consecutivos.
   */
  listByVehicleOrderedByOdometer(vehicleId: string, companyId: string): Promise<FuelRecordEntity[]>;
  /**
   * Usado pelo BI para o relatório de custo por km.
   */
  sumCostByVehicle(companyId: string, dateFrom: Date, dateTo: Date): Promise<Array<{ vehicleId: string; totalCost: number }>>;
}
