export type TripStatus = 'PLANEJADA' | 'EM_ANDAMENTO' | 'CONCLUIDA' | 'CANCELADA';

/**
 * Entidade de domínio — Viagem.
 * Concentra o ciclo de vida da viagem (planejar -> iniciar -> finalizar/cancelar),
 * independente de Prisma/HTTP.
 */
export class TripEntity {
  constructor(
    public readonly id: string,
    public originAddress: string,
    public destinationAddress: string,
    public scheduledStart: Date,
    public status: TripStatus,
    public readonly companyId: string,
    public readonly vehicleId: string,
    public readonly driverId: string,
    public implementId?: string | null,
    public cargoDescription?: string | null,
    public cargoWeightKg?: number | null,
    public scheduledEnd?: Date | null,
    public actualStart?: Date | null,
    public actualEnd?: Date | null,
    public startOdometerKm?: number | null,
    public endOdometerKm?: number | null,
    public distanceKm?: number | null,
    public notes?: string | null,
  ) {}

  /**
   * Regra de negócio: só é possível iniciar uma viagem que ainda está PLANEJADA.
   */
  start(startOdometerKm: number, referenceDate: Date = new Date()) {
    if (this.status !== 'PLANEJADA') {
      throw new Error('Só é possível iniciar uma viagem que esteja com status PLANEJADA');
    }
    this.status = 'EM_ANDAMENTO';
    this.actualStart = referenceDate;
    this.startOdometerKm = startOdometerKm;
  }

  /**
   * Regra de negócio: só é possível finalizar uma viagem EM_ANDAMENTO,
   * e o odômetro final não pode ser menor que o inicial.
   */
  finish(endOdometerKm: number, referenceDate: Date = new Date()) {
    if (this.status !== 'EM_ANDAMENTO') {
      throw new Error('Só é possível finalizar uma viagem que esteja EM_ANDAMENTO');
    }
    if (this.startOdometerKm != null && endOdometerKm < this.startOdometerKm) {
      throw new Error('O odômetro final não pode ser menor que o odômetro inicial da viagem');
    }
    this.status = 'CONCLUIDA';
    this.actualEnd = referenceDate;
    this.endOdometerKm = endOdometerKm;
    this.distanceKm =
      this.startOdometerKm != null ? endOdometerKm - this.startOdometerKm : undefined;
  }

  /**
   * Regra de negócio: só é possível cancelar viagens que ainda não foram concluídas.
   */
  cancel() {
    if (this.status === 'CONCLUIDA' || this.status === 'CANCELADA') {
      throw new Error('Não é possível cancelar uma viagem já concluída ou já cancelada');
    }
    this.status = 'CANCELADA';
  }

  /**
   * Regra de negócio: só é possível editar dados de planejamento
   * enquanto a viagem ainda não foi iniciada.
   */
  ensureEditable() {
    if (this.status !== 'PLANEJADA') {
      throw new Error('Só é possível editar uma viagem que ainda esteja PLANEJADA');
    }
  }
}
