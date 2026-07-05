/**
 * Entidade de domínio — Plano de Manutenção Preventiva.
 * Define a periodicidade (por km e/ou por tempo) e calcula a próxima execução.
 */
export class MaintenancePlanEntity {
  constructor(
    public readonly id: string,
    public description: string,
    public readonly companyId: string,
    public readonly vehicleId: string,
    public intervalKm?: number | null,
    public intervalDays?: number | null,
    public nextDueKm?: number | null,
    public nextDueDate?: Date | null,
    public isActive: boolean = true,
  ) {}

  /**
   * Regra de negócio: ao concluir uma OS vinculada a este plano,
   * a próxima execução é recalculada a partir do odômetro/data atuais.
   */
  scheduleNextExecution(currentOdometerKm: number, referenceDate: Date = new Date()) {
    if (this.intervalKm) {
      this.nextDueKm = currentOdometerKm + this.intervalKm;
    }
    if (this.intervalDays) {
      const next = new Date(referenceDate);
      next.setDate(next.getDate() + this.intervalDays);
      this.nextDueDate = next;
    }
  }

  isDue(currentOdometerKm: number, referenceDate: Date = new Date()): boolean {
    const dueByKm = this.nextDueKm != null && currentOdometerKm >= this.nextDueKm;
    const dueByDate = this.nextDueDate != null && referenceDate >= this.nextDueDate;
    return dueByKm || dueByDate;
  }
}
