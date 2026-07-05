import { MaintenanceOrderEntity, MaintenanceOrderStatus } from '../entities/maintenance-order.entity';

export const MAINTENANCE_ORDER_REPOSITORY = Symbol('MAINTENANCE_ORDER_REPOSITORY');

export interface MaintenanceOrderFilter {
  status?: MaintenanceOrderStatus;
  vehicleId?: string;
  page?: number;
  pageSize?: number;
}

export interface IMaintenanceOrderRepository {
  findById(id: string, companyId: string): Promise<MaintenanceOrderEntity | null>;
  findOpenByVehicle(vehicleId: string, companyId: string): Promise<MaintenanceOrderEntity | null>;
  create(order: Omit<MaintenanceOrderEntity, 'start' | 'complete' | 'cancel' | 'addItem'>): Promise<MaintenanceOrderEntity>;
  update(order: MaintenanceOrderEntity): Promise<MaintenanceOrderEntity>;
  list(companyId: string, filter: MaintenanceOrderFilter): Promise<{ items: MaintenanceOrderEntity[]; total: number }>;
  /**
   * Usado pelo BI para o relatório de custo por km — soma apenas OS CONCLUIDA no período.
   */
  sumCostByVehicle(companyId: string, dateFrom: Date, dateTo: Date): Promise<Array<{ vehicleId: string; totalCost: number }>>;
}
