import { MaintenanceItemEntity } from './maintenance-item.entity';

export type MaintenanceType = 'PREVENTIVA' | 'CORRETIVA';
export type MaintenanceOrderStatus = 'ABERTA' | 'EM_EXECUCAO' | 'CONCLUIDA' | 'CANCELADA';

/**
 * Entidade de domínio — Ordem de Serviço de manutenção.
 * Concentra o ciclo de vida (abrir -> iniciar -> concluir/cancelar) e o cálculo de custo,
 * independente de Prisma/HTTP.
 */
export class MaintenanceOrderEntity {
  constructor(
    public readonly id: string,
    public type: MaintenanceType,
    public problemDescription: string,
    public status: MaintenanceOrderStatus,
    public readonly companyId: string,
    public readonly vehicleId: string,
    public planId?: string | null,
    public mechanicName?: string | null,
    public openedAt: Date = new Date(),
    public startedAt?: Date | null,
    public completedAt?: Date | null,
    public odometerKm?: number | null,
    public totalCost: number = 0,
    public notes?: string | null,
    public items: MaintenanceItemEntity[] = [],
  ) {}

  /**
   * Regra de negócio: só é possível iniciar uma OS que ainda está ABERTA.
   */
  start(referenceDate: Date = new Date()) {
    if (this.status !== 'ABERTA') {
      throw new Error('Só é possível iniciar uma ordem de serviço que esteja ABERTA');
    }
    this.status = 'EM_EXECUCAO';
    this.startedAt = referenceDate;
  }

  /**
   * Regra de negócio: só é possível concluir uma OS EM_EXECUCAO.
   * O custo total é recalculado a partir dos itens no momento da conclusão.
   */
  complete(referenceDate: Date = new Date()) {
    if (this.status !== 'EM_EXECUCAO') {
      throw new Error('Só é possível concluir uma ordem de serviço que esteja EM_EXECUCAO');
    }
    this.status = 'CONCLUIDA';
    this.completedAt = referenceDate;
    this.totalCost = this.recalculateTotalCost();
  }

  cancel() {
    if (this.status === 'CONCLUIDA' || this.status === 'CANCELADA') {
      throw new Error('Não é possível cancelar uma ordem de serviço já concluída ou já cancelada');
    }
    this.status = 'CANCELADA';
  }

  addItem(item: MaintenanceItemEntity) {
    if (this.status === 'CONCLUIDA' || this.status === 'CANCELADA') {
      throw new Error('Não é possível adicionar itens a uma ordem de serviço finalizada');
    }
    this.items.push(item);
    this.totalCost = this.recalculateTotalCost();
  }

  private recalculateTotalCost(): number {
    return this.items.reduce((sum, item) => sum + item.totalCost, 0);
  }
}
