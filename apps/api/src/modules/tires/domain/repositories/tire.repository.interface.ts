import { TireEntity, TireStatus } from '../entities/tire.entity';

export const TIRE_REPOSITORY = Symbol('TIRE_REPOSITORY');

export interface TireFilter {
  status?: TireStatus;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface ITireRepository {
  findById(id: string, companyId: string): Promise<TireEntity | null>;
  findBySerialNumber(serialNumber: string, companyId: string): Promise<TireEntity | null>;
  create(tire: Omit<TireEntity, 'isInstallable' | 'markAsInstalled' | 'markAsRemoved' | 'retread' | 'scrap'>): Promise<TireEntity>;
  update(tire: TireEntity): Promise<TireEntity>;
  list(companyId: string, filter: TireFilter): Promise<{ items: TireEntity[]; total: number }>;
}
