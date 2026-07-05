import { DriverEntity, DriverStatus } from '../entities/driver.entity';

export const DRIVER_REPOSITORY = Symbol('DRIVER_REPOSITORY');

export interface DriverFilter {
  status?: DriverStatus;
  search?: string; // busca por nome/CPF
  cnhExpiringInDays?: number;
  page?: number;
  pageSize?: number;
}

export interface IDriverRepository {
  findById(id: string, companyId: string): Promise<DriverEntity | null>;
  findByCpf(cpf: string, companyId: string): Promise<DriverEntity | null>;
  findByCnhNumber(cnhNumber: string, companyId: string): Promise<DriverEntity | null>;
  findByUserId(userId: string, companyId: string): Promise<DriverEntity | null>;
  create(driver: Omit<DriverEntity, 'isCnhValid' | 'isCnhExpiringSoon' | 'assignVehicle' | 'unassignVehicle' | 'changeStatus'>): Promise<DriverEntity>;
  update(driver: DriverEntity): Promise<DriverEntity>;
  list(companyId: string, filter: DriverFilter): Promise<{ items: DriverEntity[]; total: number }>;
  softDelete(id: string, companyId: string): Promise<void>;
}
