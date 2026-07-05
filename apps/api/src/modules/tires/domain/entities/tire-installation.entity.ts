/**
 * Entidade de domínio — Instalação de Pneu (histórico de posição/rodízio).
 * Concentra a regra de fechamento (remoção) do ciclo de instalação.
 */
export class TireInstallationEntity {
  constructor(
    public readonly id: string,
    public readonly tireId: string,
    public readonly vehicleId: string,
    public position: string,
    public readonly kmAtInstall: number,
    public readonly companyId: string,
    public readonly installedAt: Date = new Date(),
    public removedAt?: Date | null,
    public kmAtRemoval?: number | null,
  ) {}

  get isActive(): boolean {
    return this.removedAt == null;
  }

  /**
   * Regra de negócio: só é possível remover uma instalação ativa,
   * e o km de remoção não pode ser menor que o km de instalação.
   */
  close(kmAtRemoval: number, referenceDate: Date = new Date()) {
    if (!this.isActive) {
      throw new Error('Esta instalação de pneu já foi encerrada');
    }
    if (kmAtRemoval < this.kmAtInstall) {
      throw new Error('O odômetro de remoção não pode ser menor que o odômetro de instalação');
    }
    this.removedAt = referenceDate;
    this.kmAtRemoval = kmAtRemoval;
  }

  get distanceRoddedKm(): number {
    return this.kmAtRemoval != null ? this.kmAtRemoval - this.kmAtInstall : 0;
  }
}
