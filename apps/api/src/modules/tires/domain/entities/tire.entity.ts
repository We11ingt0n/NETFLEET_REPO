export type TireStatus = 'NOVO' | 'EM_USO' | 'RECAPADO' | 'SUCATEADO';

/**
 * Entidade de domínio — Pneu.
 * Concentra o ciclo de vida (novo -> em uso -> recapado -> sucateado)
 * e o acúmulo de vida útil em km, independente de Prisma/HTTP.
 */
export class TireEntity {
  constructor(
    public readonly id: string,
    public serialNumber: string,
    public brand: string,
    public model: string,
    public size: string,
    public purchaseCost: number,
    public purchaseDate: Date,
    public status: TireStatus,
    public readonly companyId: string,
    public retreadCount: number = 0,
    public totalLifeKm: number = 0,
  ) {}

  get isInstallable(): boolean {
    return this.status !== 'SUCATEADO';
  }

  /**
   * Regra de negócio: instalar marca o pneu como EM_USO; só é possível
   * se ele ainda não estiver sucateado.
   */
  markAsInstalled() {
    if (!this.isInstallable) {
      throw new Error('Não é possível instalar um pneu sucateado');
    }
    this.status = 'EM_USO';
  }

  /**
   * Regra de negócio: ao remover, acumula a distância rodada no trecho
   * na vida útil total do pneu.
   */
  markAsRemoved(distanceRoddedKm: number) {
    if (distanceRoddedKm > 0) {
      this.totalLifeKm += distanceRoddedKm;
    }
    // status permanece o que era antes de instalar (NOVO/RECAPADO) até nova ação
  }

  /**
   * Regra de negócio: só é possível recapar um pneu que não está instalado
   * nem já sucateado.
   */
  retread() {
    if (this.status === 'EM_USO') {
      throw new Error('Não é possível recapar um pneu que está instalado em um veículo');
    }
    if (this.status === 'SUCATEADO') {
      throw new Error('Não é possível recapar um pneu já sucateado');
    }
    this.retreadCount += 1;
    this.status = 'RECAPADO';
  }

  /**
   * Regra de negócio: só é possível sucatear um pneu que não está instalado.
   */
  scrap() {
    if (this.status === 'EM_USO') {
      throw new Error('Não é possível sucatear um pneu que está instalado em um veículo');
    }
    this.status = 'SUCATEADO';
  }
}
