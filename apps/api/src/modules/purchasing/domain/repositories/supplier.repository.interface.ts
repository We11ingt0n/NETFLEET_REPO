import { SupplierEntity } from '../entities/supplier.entity';

export const SUPPLIER_REPOSITORY = Symbol('SUPPLIER_REPOSITORY');

export interface ISupplierRepository {
  findById(id: string, companyId: string): Promise<SupplierEntity | null>;
  findByDocument(document: string, companyId: string): Promise<SupplierEntity | null>;
  create(supplier: Omit<SupplierEntity, 'deactivate'>): Promise<SupplierEntity>;
  update(supplier: SupplierEntity): Promise<SupplierEntity>;
  list(companyId: string): Promise<SupplierEntity[]>;
}
