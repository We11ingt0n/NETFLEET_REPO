import { StockMovementEntity } from '../entities/stock-movement.entity';

export const STOCK_MOVEMENT_REPOSITORY = Symbol('STOCK_MOVEMENT_REPOSITORY');

export interface StockMovementFilter {
  itemId?: string;
  page?: number;
  pageSize?: number;
}

export interface IStockMovementRepository {
  create(movement: Omit<StockMovementEntity, never>): Promise<StockMovementEntity>;
  list(companyId: string, filter: StockMovementFilter): Promise<{ items: StockMovementEntity[]; total: number }>;
  /**
   * Soma o valor total consumido (SAIDA) por item num período — usado no cálculo da Curva ABC.
   */
  sumExitValueByItem(companyId: string, sinceDate: Date): Promise<Array<{ itemId: string; totalValue: number }>>;
}
