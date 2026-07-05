import { ImplementEntity } from '../entities/implement.entity';

export const IMPLEMENT_REPOSITORY = Symbol('IMPLEMENT_REPOSITORY');

export interface IImplementRepository {
  findById(id: string, companyId: string): Promise<ImplementEntity | null>;
  findByPlate(plate: string, companyId: string): Promise<ImplementEntity | null>;
  create(implement_: Omit<ImplementEntity, 'couple' | 'decouple'>): Promise<ImplementEntity>;
  update(implement_: ImplementEntity): Promise<ImplementEntity>;
  list(companyId: string): Promise<ImplementEntity[]>;
  softDelete(id: string, companyId: string): Promise<void>;
}
