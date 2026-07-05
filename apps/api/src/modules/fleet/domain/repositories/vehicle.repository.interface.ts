import { VehicleEntity, VehicleStatus, VehicleType } from '../entities/vehicle.entity';

export const VEHICLE_REPOSITORY = Symbol('VEHICLE_REPOSITORY');

export interface VehicleFilter {
  status?: VehicleStatus;
  type?: VehicleType;
  search?: string; // busca por placa
  page?: number;
  pageSize?: number;
}

export interface IVehicleRepository {
  findById(id: string, companyId: string): Promise<VehicleEntity | null>;
  findByPlate(plate: string, companyId: string): Promise<VehicleEntity | null>;
  findByRenavam(renavam: string, companyId: string): Promise<VehicleEntity | null>;
  create(vehicle: Omit<VehicleEntity, 'changeStatus' | 'updateOdometer'>): Promise<VehicleEntity>;
  update(vehicle: VehicleEntity): Promise<VehicleEntity>;
  list(companyId: string, filter: VehicleFilter): Promise<{ items: VehicleEntity[]; total: number }>;
  softDelete(id: string, companyId: string): Promise<void>;
  /**
   * Usado pelo BI para a visão geral da frota (quantos veículos em cada status).
   */
  countByStatus(companyId: string): Promise<Record<VehicleStatus, number>>;
}
