import { TireInstallationEntity } from '../entities/tire-installation.entity';

export const TIRE_INSTALLATION_REPOSITORY = Symbol('TIRE_INSTALLATION_REPOSITORY');

export interface ITireInstallationRepository {
  findActiveByTire(tireId: string, companyId: string): Promise<TireInstallationEntity | null>;
  findActiveByVehicleAndPosition(vehicleId: string, position: string, companyId: string): Promise<TireInstallationEntity | null>;
  create(installation: Omit<TireInstallationEntity, 'isActive' | 'close' | 'distanceRoddedKm'>): Promise<TireInstallationEntity>;
  update(installation: TireInstallationEntity): Promise<TireInstallationEntity>;
  listByVehicle(vehicleId: string, companyId: string): Promise<TireInstallationEntity[]>;
  listByTire(tireId: string, companyId: string): Promise<TireInstallationEntity[]>;
}
