import { FuelStationEntity } from '../entities/fuel-station.entity';

export const FUEL_STATION_REPOSITORY = Symbol('FUEL_STATION_REPOSITORY');

export interface IFuelStationRepository {
  findById(id: string, companyId: string): Promise<FuelStationEntity | null>;
  create(station: Omit<FuelStationEntity, never>): Promise<FuelStationEntity>;
  list(companyId: string): Promise<FuelStationEntity[]>;
}
