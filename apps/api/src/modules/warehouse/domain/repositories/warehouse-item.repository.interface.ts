import { WarehouseItemEntity, AbcClass } from '../entities/warehouse-item.entity';

export const WAREHOUSE_ITEM_REPOSITORY = Symbol('WAREHOUSE_ITEM_REPOSITORY');

export interface WarehouseItemFilter {
  search?: string; // busca por nome/SKU/código de barras
  belowMinimum?: boolean;
  abcClass?: AbcClass;
  page?: number;
  pageSize?: number;
}

export interface IWarehouseItemRepository {
  findById(id: string, companyId: string): Promise<WarehouseItemEntity | null>;
  findBySku(sku: string, companyId: string): Promise<WarehouseItemEntity | null>;
  findByBarcode(barcode: string, companyId: string): Promise<WarehouseItemEntity | null>;
  create(item: Omit<WarehouseItemEntity, 'isBelowMinimum' | 'registerEntry' | 'registerExit' | 'registerAdjustment'>): Promise<WarehouseItemEntity>;
  update(item: WarehouseItemEntity): Promise<WarehouseItemEntity>;
  list(companyId: string, filter: WarehouseItemFilter): Promise<{ items: WarehouseItemEntity[]; total: number }>;
  listAllActive(companyId: string): Promise<WarehouseItemEntity[]>;
  softDelete(id: string, companyId: string): Promise<void>;
}
