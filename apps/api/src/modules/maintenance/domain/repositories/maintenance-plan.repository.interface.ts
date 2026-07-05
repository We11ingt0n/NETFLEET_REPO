import { MaintenancePlanEntity } from '../entities/maintenance-plan.entity';

export const MAINTENANCE_PLAN_REPOSITORY = Symbol('MAINTENANCE_PLAN_REPOSITORY');

export interface IMaintenancePlanRepository {
  findById(id: string, companyId: string): Promise<MaintenancePlanEntity | null>;
  create(plan: Omit<MaintenancePlanEntity, 'scheduleNextExecution' | 'isDue'>): Promise<MaintenancePlanEntity>;
  update(plan: MaintenancePlanEntity): Promise<MaintenancePlanEntity>;
  listByVehicle(vehicleId: string, companyId: string): Promise<MaintenancePlanEntity[]>;
  softDelete(id: string, companyId: string): Promise<void>;
  /**
   * Usado pelo BI para verificar quais planos preventivos estão vencidos (isDue()).
   */
  listAllActive(companyId: string): Promise<MaintenancePlanEntity[]>;
}
