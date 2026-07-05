export type DriverStatus = 'DISPONIVEL' | 'EM_VIAGEM' | 'FOLGA' | 'FERIAS' | 'SUSPENSO' | 'INATIVO';

export type CnhCategory = 'A' | 'B' | 'C' | 'D' | 'E' | 'AB' | 'AC' | 'AD' | 'AE';

/**
 * Entidade de domínio — Motorista.
 * Concentra as regras de negócio ligadas à habilitação e disponibilidade,
 * independente de Prisma/HTTP.
 */
export class DriverEntity {
  constructor(
    public readonly id: string,
    public name: string,
    public cpf: string,
    public phone: string,
    public birthDate: Date,
    public admissionDate: Date,
    public cnhNumber: string,
    public cnhCategory: CnhCategory,
    public cnhExpiration: Date,
    public status: DriverStatus,
    public readonly companyId: string,
    public userId?: string | null,
    public currentVehicleId?: string | null,
  ) {}

  isCnhValid(referenceDate: Date = new Date()): boolean {
    return this.cnhExpiration.getTime() > referenceDate.getTime();
  }

  isCnhExpiringSoon(days = 30, referenceDate: Date = new Date()): boolean {
    const limit = new Date(referenceDate);
    limit.setDate(limit.getDate() + days);
    return this.isCnhValid(referenceDate) && this.cnhExpiration.getTime() <= limit.getTime();
  }

  /**
   * Regra de negócio: só é possível atribuir veículo a motorista apto
   * (CNH válida e não suspenso/inativo).
   */
  assignVehicle(vehicleId: string) {
    if (!this.isCnhValid()) {
      throw new Error('Não é possível atribuir veículo: CNH do motorista está vencida');
    }
    if (this.status === 'SUSPENSO' || this.status === 'INATIVO') {
      throw new Error('Não é possível atribuir veículo: motorista suspenso ou inativo');
    }
    this.currentVehicleId = vehicleId;
    this.status = 'EM_VIAGEM';
  }

  unassignVehicle() {
    this.currentVehicleId = null;
    if (this.status === 'EM_VIAGEM') {
      this.status = 'DISPONIVEL';
    }
  }

  changeStatus(newStatus: DriverStatus) {
    if (newStatus === 'EM_VIAGEM' && !this.currentVehicleId) {
      throw new Error('Motorista não pode ficar "EM_VIAGEM" sem um veículo atribuído');
    }
    this.status = newStatus;
  }
}
